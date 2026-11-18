import assert from 'node:assert/strict';
import { test } from 'node:test';
import { odbiorcyWydatkow } from '../pwa/src/lib/analiza/odbiorcyWydatkow.ts';
import type { Konto, Transakcja } from '../pwa/src/lib/dane/typy.ts';

const konta: Konto[] = [{ uid: 'k', nazwa: 'KOWALSKI JAN', ibanKoniec: '0000', waluta: 'PLN', saldo: 0, saldoData: null }];
let n = 0;
const t = (data: string, kwota: number, kontrahent: string, opis = ''): Transakcja => ({
  id: `t${++n}`,
  kontoUid: 'k',
  data,
  kwota,
  kontrahent,
  opis,
  status: 'BOOK',
});

test('odbiorcy wydatków: grupowanie, suma bez minusa, udział w wydatkach, kolejność i limit 10', () => {
  const dane = [
    t('2026-11-02', -100, 'BIEDRONKA'),
    t('2026-11-05', -150, 'BIEDRONKA'),
    t('2026-11-08', -50, 'MCDONALDS'),
    t('2026-11-10', -200, 'ZABKA'),
    t('2026-11-12', 5000, 'PRACODAWCA'), // wpływ - pomijany
    t('2026-11-15', -300, 'KOWALSKI JAN'), // przelew własny - pomijany
    t('2026-10-31', -999, 'SKLEP'), // poza okresem gdy data < od
    t('2026-11-18', 0, 'ZERO'), // kwota 0 - pomijana
  ];

  const wynik = odbiorcyWydatkow(dane, konta, '2026-11-01', '2026-11-30');
  // Wydatki w okresie (bez wpływów i własnych): Biedronka (250), Żabka (200), McDonalds (50). Razem = 500.
  assert.equal(wynik.length, 3);
  assert.deepEqual(wynik[0], { klucz: 'biedronka', nazwa: 'Biedronka', suma: 250, ile: 2, udzial: 0.5 });
  assert.deepEqual(wynik[1], { klucz: 'zabka', nazwa: 'Zabka', suma: 200, ile: 1, udzial: 0.4 });
  assert.deepEqual(wynik[2], { klucz: 'mcdonalds', nazwa: 'Mcdonalds', suma: 50, ile: 1, udzial: 0.1 });
});

test('odbiorcy wydatków: płatności kartą z opisu bez pola kontrahent', () => {
  const dane = [
    t('2026-11-05', -45, '', 'ZABKA Z6141 K.1  RZESZOW POL 2026-11-05'),
    t('2026-11-06', -55, '', 'ZABKA ZF858 K.1  KRAKOW POL 2026-11-06'),
    t('2026-11-07', -30, '', 'BOLT.EU/O/2611071940  Tallinn EST 2026-11-07'),
  ];

  const wynik = odbiorcyWydatkow(dane, konta, '2026-11-01', '2026-11-30');
  assert.equal(wynik.length, 2);
  assert.equal(wynik[0]?.klucz, 'zabka');
  assert.equal(wynik[0]?.suma, 100);
  assert.equal(wynik[0]?.ile, 2);
  assert.equal(wynik[1]?.klucz, 'bolt.eu');
  assert.equal(wynik[1]?.suma, 30);
});

test('odbiorcy wydatków: pusta lista transakcji zwraca pustą tablicę', () => {
  assert.deepEqual(odbiorcyWydatkow([], konta, '2026-11-01', '2026-11-30'), []);
});

test('odbiorcy wydatków: limit ogranicza wynik do zadanego top N', () => {
  const dane = Array.from({ length: 15 }, (_, i) => t('2026-11-10', -(i + 1) * 10, `Odbiorca ${i + 1}`));
  const top5 = odbiorcyWydatkow(dane, konta, '2026-11-01', '2026-11-30', 5);
  assert.equal(top5.length, 5);
  assert.equal(top5[0]?.suma, 150); // największy pierwszy
  const top10 = odbiorcyWydatkow(dane, konta, '2026-11-01', '2026-11-30', 10);
  assert.equal(top10.length, 10);
});
