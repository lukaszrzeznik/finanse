import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Konto, Transakcja } from '../pwa/src/lib/dane/typy.ts';
import { KATEGORIE_DOMYSLNE } from '../pwa/src/lib/kategorie/domyslne.ts';
import { opisWiersza } from '../pwa/src/lib/transakcje/opisWiersza.ts';

const konta: Konto[] = [{ uid: 'a', nazwa: 'Konto osobiste', ibanKoniec: '1', waluta: 'PLN', saldo: 0, saldoData: null }, { uid: 'b', nazwa: 'Oszczędności', ibanKoniec: '2', waluta: 'PLN', saldo: 0, saldoData: null }];
const t = (nad: Partial<Transakcja>): Transakcja => ({ id: 'x', kontoUid: 'a', data: '2026-11-17', kwota: -15, kontrahent: '', opis: '', status: 'BOOK', ...nad });
const opis = (nad: Partial<Transakcja>) => opisWiersza(t(nad), konta, KATEGORIE_DOMYSLNE, []);

test('płatność kartą bez kontrahenta: tytuł to nazwa sklepu z opisu, a nie "Transakcja"', () => {
  const o = opis({ opis: 'McDonalds 072 Rzeszow 1  Rzeszow POL 2026-11-17' });
  assert.equal(o.tytul, 'McDonalds');
  assert.equal(o.awatar, 'M');
  assert.match(o.podtytul, /Rzeszow/);
});

test('nazwa wielkimi literami z banku jest zamieniona na zwykłą pisownię', () => {
  const o = opis({ opis: 'RUBIN CLUB          RZESZOW      POL 2026-11-16', kwota: -60 });
  assert.equal(o.tytul, 'Rubin Club');
  assert.match(o.podtytul, /Rzeszow/);
});

test('kontrahent z banku ma pierwszeństwo, a kategoria trafia do podtytułu', () => {
  const o = opis({ kontrahent: 'Biedronka', opis: 'Zakupy' });
  assert.equal(o.tytul, 'Biedronka');
  assert.match(o.podtytul, /Zakupy spożywcze/);
  assert.equal(o.awatar, 'B');
  assert.ok(o.kolor !== null && o.kolor >= 1 && o.kolor <= 8);
});

test('bez żadnych danych tytuł to "Transakcja", a awatar nigdy nie jest znakiem zapytania', () => {
  const o = opis({});
  assert.equal(o.tytul, 'Transakcja');
  assert.notEqual(o.awatar, '?');
});

test('wpłaty i przelewy własne nie dostają koloru kategorii; przelew własny jest opisany', () => {
  assert.equal(opis({ kwota: 500, kontrahent: 'Klient' }).kolor, null);
  const wlasny = opis({ kontrahent: 'Oszczędności', kwota: -300 });
  assert.equal(wlasny.podtytul, 'Przelew własny');
  assert.equal(wlasny.kolor, null);
});

test('ręczny wpis gotówkowy pokazuje opis po "Gotówka"', () => {
  const o = opisWiersza(t({ status: 'RĘCZNA', kontoUid: 'gotowka', kontrahent: 'Kawa', opis: 'z automatu' }), konta, KATEGORIE_DOMYSLNE, []);
  assert.match(o.podtytul, /^Gotówka · z automatu$/);
});

test('nazwa zaczynająca się od cyfry lub znaku specjalnego daje sensowny awatar', () => {
  assert.equal(opis({ kontrahent: '7-ELEVEN' }).awatar, '7');
  assert.equal(opis({ kontrahent: '»»»' }).awatar, '•');
});

test('wydatek z rozpoznaną kategorią dostaje ikonę kategorii, a wpływ i nieznana kategoria nie', () => {
  assert.ok((opis({ kontrahent: 'Biedronka' }).ikona ?? '').length > 0);
  assert.equal(opis({ kontrahent: 'Pracodawca', kwota: 5000 }).ikona, null);
  assert.equal(opis({ kontrahent: 'Zupełnie Nieznany Sklep XYZ' }).ikona, null);
});
