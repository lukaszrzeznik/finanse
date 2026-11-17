import assert from 'node:assert/strict';
import { test } from 'node:test';
import { zrodlaWplywow } from '../pwa/src/lib/analiza/zrodlaWplywow.ts';
import type { Konto, Transakcja } from '../pwa/src/lib/dane/typy.ts';
import { ladnaNazwa } from '../pwa/src/lib/format/ladnaNazwa.ts';
import { czyPasuje } from '../pwa/src/lib/kategorie/czyPasuje.ts';
import { etykietaSprzedawcy, kluczSprzedawcy } from '../pwa/src/lib/kategorie/kluczSprzedawcy.ts';

const konta: Konto[] = [{ uid: 'k', nazwa: 'KOWALSKI JAN', ibanKoniec: '0000', waluta: 'PLN', saldo: 0, saldoData: null }];
let n = 0;
const t = (data: string, kwota: number, kontrahent: string, opis = ''): Transakcja => ({ id: `t${++n}`, kontoUid: 'k', data, kwota, kontrahent, opis, status: 'BOOK' });
const klucz = (opis: string): string => kluczSprzedawcy({ kontrahent: '', opis });

test('klucz sprzedawcy: ta sama sieć w różnych oddziałach, miastach i zamówieniach to jeden sprzedawca', () => {
  assert.equal(klucz('ZABKA Z6141 K.1  RZESZOW POL 2026-11-10'), klucz('ZABKA ZF858 K.1  KRAKOW POL 2026-11-11'));
  assert.equal(klucz('ZABKA Z6141 K.1  RZESZOW POL 2026-11-10'), 'zabka');
  assert.equal(klucz('bolt.eu/o/2611060940  Tallinn EST 2026-11-06'), klucz('bolt.eu/o/2611071940  Tallinn EST 2026-11-07'));
  assert.equal(klucz('McDonalds 072 Rzeszow 1  Rzeszow POL 2026-11-15'), klucz('McDonalds 111  Krakow POL 2026-11-15'));
  assert.equal(klucz('PKP Intercity S.A. --00  Warszawa POL 2026-11-07'), 'pkp intercity s.a.');
  assert.equal(etykietaSprzedawcy({ kontrahent: '', opis: 'McDonalds 072 Rzeszow 1  Rzeszow POL 2026-11-15' }), 'McDonalds');
});

test('nazwa sklepu z cyfrą nie daje pustego klucza, a cyfry odcinają tylko, gdy zostaje inna nazwa', () => {
  assert.equal(klucz('7-ELEVEN  KRAKOW POL 2026-11-10'), '7-eleven');
  assert.equal(klucz('4F SPORT 12  LODZ POL 2026-11-10'), '4f sport');
  assert.equal(etykietaSprzedawcy({ kontrahent: '', opis: '7-ELEVEN  KRAKOW POL 2026-11-10' }), '7-ELEVEN');
});

test('słowo kluczowe do 3 znaków pasuje tylko jako cały wyraz, dłuższe na początku wyrazu', () => {
  assert.equal(czyPasuje('legend barber shop', 'bar'), false);
  assert.equal(czyPasuje('bar mleczny', 'bar'), true);
  assert.equal(czyPasuje('restauracja fuente', 'restaur'), true);
  assert.equal(czyPasuje('shell stacja', 'shell'), true);
});

test('ładna nazwa: tylko pisownia samymi wielkimi literami jest poprawiana', () => {
  assert.equal(ladnaNazwa('ŁUKASZ RZEŹNIK'), 'Łukasz Rzeźnik');
  assert.equal(ladnaNazwa('Acme Sp. z o.o.'), 'Acme Sp. z o.o.');
  assert.equal(ladnaNazwa(''), '');
});

test('źródła wpływów: grupowanie po nadawcy, suma, udział, kolejność; bez wydatków i przelewów własnych; granice okresu włącznie', () => {
  const dane = [
    t('2026-11-12', 14600, 'FIRMA ALFA'), t('2026-11-13', 3000, 'Firma Beta'), t('2026-11-16', 1000, 'FIRMA ALFA'),
    t('2026-11-10', 200, 'KOWALSKI JAN'), t('2026-11-11', -500, 'Sklep'), t('2026-10-31', 999, 'Poza okresem'), t('2026-11-30', 50, ''),
  ];
  const z = zrodlaWplywow(dane, konta, '2026-11-01', '2026-11-30');
  assert.deepEqual(z.map((x) => [x.nazwa, x.suma, x.ile]), [['Firma Alfa', 15600, 2], ['Firma Beta', 3000, 1], ['Nieznany nadawca', 50, 1]]);
  assert.equal(Math.round(z.reduce((s, x) => s + x.udzial, 0) * 1000) / 1000, 1);
  assert.deepEqual(zrodlaWplywow([], konta, '2026-11-01', '2026-11-30'), []);
});
