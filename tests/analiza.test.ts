import assert from 'node:assert/strict';
import { test } from 'node:test';
import { czyWlasny } from '../pwa/src/lib/analiza/czyWlasny.ts';
import { nadchodzace } from '../pwa/src/lib/analiza/nadchodzace.ts';
import { podsumowanie } from '../pwa/src/lib/analiza/podsumowanie.ts';
import { wykryjCykliczne } from '../pwa/src/lib/analiza/wykryjCykliczne.ts';
import type { Konto, Transakcja } from '../pwa/src/lib/dane/typy.ts';

const konta: Konto[] = [
  { uid: 'a', nazwa: 'Konto osobiste', ibanKoniec: '1', waluta: 'PLN', saldo: 0, saldoData: null },
  { uid: 'b', nazwa: 'Oszczędności', ibanKoniec: '2', waluta: 'PLN', saldo: 0, saldoData: null },
];
const t = (id: string, data: string, kwota: number, kontrahent: string): Transakcja => ({ id, kontoUid: 'a', data, kwota, kontrahent, opis: '', status: 'BOOK' });

test('przelew własny jest rozpoznany po nazwie konta', () => {
  assert.equal(czyWlasny(t('1', '2026-11-01', -100, 'Oszczędności'), konta), true);
  assert.equal(czyWlasny(t('2', '2026-11-01', -100, 'Lidl'), konta), false);
});

test('podsumowanie pomija przelewy własne', () => {
  const lista = [t('1', '2026-11-02', 4000, 'Firma'), t('2', '2026-11-03', -100, 'Lidl'), t('3', '2026-11-04', -1000, 'Oszczędności'), t('4', '2026-10-04', -50, 'Lidl')];
  assert.deepEqual(podsumowanie(lista, konta, '2026-11'), { wplywy: 4000, wydatki: -100, bilans: 3900 });
});

test('cykliczne: Netflix co miesiąc wykryty, zakupy o zmiennej kwocie nie', () => {
  const lista = [
    t('1', '2026-09-12', -59.99, 'Netflix'), t('2', '2026-10-12', -59.99, 'Netflix'), t('3', '2026-11-12', -59.99, 'Netflix'),
    t('4', '2026-09-03', -40, 'Lidl'), t('5', '2026-10-15', -150, 'Lidl'), t('6', '2026-11-08', -20, 'Lidl'),
  ];
  const c = wykryjCykliczne(lista, konta, new Date(2026, 10, 16));
  assert.equal(c.length, 1);
  assert.equal(c[0]?.kontrahent, 'Netflix');
  assert.equal(c[0]?.nastepna, '2026-12-12');
});

test('nadchodzące w oknie 14 dni', () => {
  const c = [{ kontrahent: 'A', kwota: -10, dzien: 20, nastepna: '2026-11-20' }, { kontrahent: 'B', kwota: -10, dzien: 12, nastepna: '2026-12-12' }];
  assert.equal(nadchodzace(c, new Date(2026, 10, 16)).length, 1);
});

import { KATEGORIE_DOMYSLNE } from '../pwa/src/lib/kategorie/domyslne.ts';
import { kategoria } from '../pwa/src/lib/kategorie/kategoria.ts';
import { wydatkiWgKategorii } from '../pwa/src/lib/kategorie/wydatkiWgKategorii.ts';

test('kategoria po kontrahencie, nieznany trafia do Inne', () => {
  assert.equal(kategoria({ kontrahent: 'Biedronka', opis: '' }, KATEGORIE_DOMYSLNE, []), 'jedzenie');
  assert.equal(kategoria({ kontrahent: 'Netflix', opis: 'Subskrypcja' }, KATEGORIE_DOMYSLNE, []), 'subskrypcje');
  assert.equal(kategoria({ kontrahent: 'Jan Nowak', opis: 'za coś' }, KATEGORIE_DOMYSLNE, []), 'inne');
});

test('wydatki wg kategorii: bez wpływów i przelewów własnych, udziały sumują się do 1', () => {
  const lista = [t('1', '2026-11-02', 4000, 'Firma'), t('2', '2026-11-03', -300, 'Biedronka'), t('3', '2026-11-04', -100, 'Orlen'), t('4', '2026-11-05', -1000, 'Oszczędności')];
  const w = wydatkiWgKategorii(lista, konta, '2026-11', KATEGORIE_DOMYSLNE, []);
  assert.equal(w.length, 2);
  assert.equal(w[0]?.kategoria, 'jedzenie');
  assert.equal(w[0]?.nazwa, 'Zakupy spożywcze');
  assert.equal(Math.round(w.reduce((s, x) => s + x.udzial, 0) * 100), 100);
});
