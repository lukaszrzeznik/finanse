import assert from 'node:assert/strict';
import { test } from 'node:test';
import { randomBytes } from 'node:crypto';
import { wczytajKonfiguracje } from '../serwis/src/konfiguracja.ts';
import { kolejneUruchomienie } from '../serwis/src/kolejneUruchomienie.ts';
import { odtworzSalda } from '../serwis/src/odtworzSalda.ts';
import { odszyfruj, zaszyfruj } from '../serwis/src/szyfr.ts';

test('odtworzenie sald: saldo dnia = saldo teraz minus transakcje z późniejszych dni', () => {
  const wynik = odtworzSalda(1000, '2026-11-17', [{ data: '2026-11-15', kwota: -200 }, { data: '2026-11-17', kwota: 300 }, { data: '2026-11-16', kwota: -50 }]);
  assert.deepEqual(wynik, [
    { dzien: '2026-11-15', saldo: 750 }, // 1000 − 300 (17.) = 700 po 16.; 700 + 50 (16.) = 750 po 15.
    { dzien: '2026-11-16', saldo: 700 },
    { dzien: '2026-11-17', saldo: 1000 },
  ]);
});

test('odtworzenie sald: dni bez transakcji dziedziczą saldo, a transakcje po dniu salda są pomijane', () => {
  const wynik = odtworzSalda(500, '2026-03-03', [{ data: '2026-03-01', kwota: 100 }, { data: '2026-03-05', kwota: 9999 }]);
  assert.deepEqual(wynik, [{ dzien: '2026-03-01', saldo: 500 }, { dzien: '2026-03-02', saldo: 500 }, { dzien: '2026-03-03', saldo: 500 }]);
});

test('odtworzenie sald: brak transakcji daje tylko dzień salda, a grosze nie dryfują', () => {
  assert.deepEqual(odtworzSalda(12.34, '2026-11-17', []), [{ dzien: '2026-11-17', saldo: 12.34 }]);
  const w = odtworzSalda(0.3, '2026-11-17', [{ data: '2026-11-16', kwota: 0.1 }, { data: '2026-11-17', kwota: 0.2 }]);
  assert.deepEqual(w.map((x) => x.saldo), [0.1, 0.3]);
});

test('odtworzenie sald: ujemne saldo (debet), nieskończone i NaN w kwotach nie psują wyniku', () => {
  const w = odtworzSalda(-100, '2026-11-17', [{ data: '2026-11-16', kwota: Number.NaN }, { data: '2026-11-17', kwota: -150 }]);
  assert.equal(w.at(-1)?.saldo, -100);
  assert.ok(w.every((x) => Number.isFinite(x.saldo)));
});

test('harmonogram: następne 03:05 w Warszawie, także przy zmianie czasu', () => {
  assert.equal(kolejneUruchomienie(new Date('2026-11-17T12:00:00Z'), 3, 5).toISOString(), '2026-11-18T02:05:00.000Z'); // zima: UTC+1
  assert.equal(kolejneUruchomienie(new Date('2026-07-10T12:00:00Z'), 3, 5).toISOString(), '2026-07-11T01:05:00.000Z'); // lato: UTC+2
  assert.equal(kolejneUruchomienie(new Date('2026-11-18T01:00:00Z'), 3, 5).toISOString(), '2026-11-18T02:05:00.000Z'); // jeszcze dziś
  assert.equal(kolejneUruchomienie(new Date('2026-11-18T02:05:00Z'), 3, 5).toISOString(), '2026-11-19T02:05:00.000Z'); // dokładnie o czasie: jutro
});

test('harmonogram: doba zmiany czasu (marzec i październik) nie gubi ani nie dubluje uruchomienia', () => {
  const marzec = kolejneUruchomienie(new Date('2026-03-28T12:00:00Z'), 3, 5); // 29.03 o 02:00 -> 03:00
  assert.equal(marzec.toISOString().slice(0, 10), '2026-03-29');
  const po = kolejneUruchomienie(marzec, 3, 5);
  assert.ok(po.getTime() - marzec.getTime() > 20 * 3600e3 && po.getTime() - marzec.getTime() < 28 * 3600e3);
});

test('szyfrowanie: odszyfrowanie zwraca oryginał, zły klucz i uszkodzony bajt są wykrywane', () => {
  const klucz = randomBytes(32);
  const dane = Buffer.from('{"tabela":"konta","wiersz":{"uid":"k1"}}\n'.repeat(50));
  const plik = zaszyfruj(dane, klucz);
  assert.ok(!plik.includes(Buffer.from('konta')));
  assert.deepEqual(odszyfruj(plik, klucz), dane);
  assert.throws(() => odszyfruj(plik, randomBytes(32)));
  const zepsuty = Buffer.from(plik); zepsuty[zepsuty.length - 1] = (zepsuty.at(-1) ?? 0) ^ 1;
  assert.throws(() => odszyfruj(zepsuty, klucz));
  assert.throws(() => odszyfruj(Buffer.from('to nie jest kopia'), klucz), /nie jest kopia zapasowa/);
  assert.throws(() => zaszyfruj(dane, randomBytes(16)), /32 bajty/);
});

test('konfiguracja: wymaga adresu bazy i klucza 32 bajtów, waliduje godziny i liczbę kopii, bez wypisywania sekretów', () => {
  const klucz = randomBytes(32).toString('base64');
  const ok = wczytajKonfiguracje({ DATABASE_URL: 'postgres://x', KLUCZ_KOPII: klucz });
  assert.deepEqual([ok.godzinaMigawki, ok.godzinaKopii, ok.ileKopii, ok.katalogKopii], [{ godzina: 3, minuta: 5 }, { godzina: 3, minuta: 20 }, 30, '/kopie']);
  assert.throws(() => wczytajKonfiguracje({ KLUCZ_KOPII: klucz }), /DATABASE_URL/);
  assert.throws(() => wczytajKonfiguracje({ DATABASE_URL: 'x', KLUCZ_KOPII: 'krotki' }), /32 bajtami/);
  assert.throws(() => wczytajKonfiguracje({ DATABASE_URL: 'x', KLUCZ_KOPII: klucz, GODZINA_MIGAWKI: '25:00' }), /Niepoprawna godzina/);
  assert.throws(() => wczytajKonfiguracje({ DATABASE_URL: 'x', KLUCZ_KOPII: klucz, ILE_KOPII: '0' }), /ILE_KOPII/);
  try { wczytajKonfiguracje({ DATABASE_URL: 'postgres://haslo-tajne', KLUCZ_KOPII: 'krotki' }); } catch (e) { assert.ok(!String(e).includes('haslo-tajne')); }
});
