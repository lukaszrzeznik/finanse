import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Konto, Transakcja } from '../pwa/src/lib/dane/typy.ts';
import { przelaczKafelek } from '../pwa/src/lib/kafelki/przelaczKafelek.ts';
import { przesunKafelek } from '../pwa/src/lib/kafelki/przesunKafelek.ts';
import type { KonfiguracjaKokpitu } from '../pwa/src/lib/kafelki/typy.ts';
import { obliczNaDzis } from '../pwa/src/lib/naDzis/obliczNaDzis.ts';

const konta: Konto[] = [{ uid: 'a', nazwa: 'Konto', ibanKoniec: '1', waluta: 'PLN', saldo: 0, saldoData: null }];
const t = (data: string, kwota: number): Transakcja => ({ id: `${data}${kwota}`, kontoUid: 'a', data, kwota, kontrahent: 'X', opis: '', status: 'BOOK' });
const dzis = new Date(2026, 10, 16); // 16 listopada: do końca miesiąca 15 dni z dzisiejszym

test('Na dziś: przychód minus oszczędności, stałe i wydane, podzielone na pozostałe dni', () => {
  const lista = [t('2026-11-01', 10000), t('2026-11-05', -2000), t('2026-11-16', -100)];
  const w = obliczNaDzis({ transakcje: lista, konta, miesiac: '2026-11', dzis, celOszczedzania: 0.2, cykliczne: [{ kontrahent: 'Czynsz', kwota: -1000, dzien: 25, nastepna: '2026-11-25' }] });
  assert.equal(w.oszczednosci, 2000);
  assert.equal(w.stalePozostale, 1000);
  assert.equal(w.pozostalo, 4900); // 10000 − 2000 − 1000 − 2100
  assert.equal(w.dni, 15);
  assert.equal(w.naDzien, 333.33); // (4900 + 100 wydane dziś) / 15, zaokrąglone do grosza
  assert.equal(w.zostaloDzis, 233.33);
  assert.equal(w.status, 'ok');
});

test('Na dziś: płatność cykliczna z przyszłego miesiąca albo z przeszłości nie obniża limitu', () => {
  const lista = [t('2026-11-01', 5000)];
  const cykliczne = [
    { kontrahent: 'A', kwota: -300, dzien: 3, nastepna: '2026-11-03' },
    { kontrahent: 'B', kwota: -400, dzien: 2, nastepna: '2026-12-02' },
    { kontrahent: 'C', kwota: 200, dzien: 20, nastepna: '2026-11-20' },
  ];
  assert.equal(obliczNaDzis({ transakcje: lista, konta, miesiac: '2026-11', dzis, celOszczedzania: 0, cykliczne }).stalePozostale, 0);
});

test('Na dziś: przekroczony budżet i brak przychodu nie dają ujemnego limitu', () => {
  const w = obliczNaDzis({ transakcje: [t('2026-11-02', 1000), t('2026-11-03', -1500)], konta, miesiac: '2026-11', dzis, celOszczedzania: 0.2, cykliczne: [] });
  assert.equal(w.status, 'przekroczone');
  assert.equal(w.naDzien, 0);
  assert.ok(w.pozostalo < 0);
});

test('Na dziś: bez wpływów w tym miesiącu bierze średnią z poprzednich i nie wymyśla jej bez historii', () => {
  const historia = [t('2026-10-05', 6000), t('2026-09-05', 4000)];
  assert.equal(obliczNaDzis({ transakcje: historia, konta, miesiac: '2026-11', dzis, celOszczedzania: 0, cykliczne: [] }).przychod, 5000);
  assert.equal(obliczNaDzis({ transakcje: [], konta, miesiac: '2026-11', dzis, celOszczedzania: 0, cykliczne: [] }).przychod, 0);
});

test('Na dziś: miesiąc zamknięty pokazuje bilans, nie limit', () => {
  const w = obliczNaDzis({ transakcje: [t('2026-10-01', 3000), t('2026-10-10', -1000)], konta, miesiac: '2026-10', dzis, celOszczedzania: 0.2, cykliczne: [] });
  assert.equal(w.status, 'zamkniety');
  assert.equal(w.bilans, 2000);
  assert.equal(w.naDzien, 0);
});

const uklad: KonfiguracjaKokpitu = { kolejnosc: ['a', 'b', 'c', 'd'], ukryte: ['b'], wlasne: [] };

test('układ Startu: przesuwanie omija ukryte kafelki i nie wychodzi poza brzeg', () => {
  assert.deepEqual(przesunKafelek(uklad, 'a', 1).kolejnosc, ['c', 'b', 'a', 'd']);
  assert.deepEqual(przesunKafelek(uklad, 'c', -1).kolejnosc, ['c', 'b', 'a', 'd']);
  assert.equal(przesunKafelek(uklad, 'a', -1), uklad);
  assert.equal(przesunKafelek(uklad, 'd', 1), uklad);
});

test('układ Startu: ukrywanie i pokazywanie (pokazany ląduje na końcu), nieznany id ignorowany', () => {
  assert.deepEqual(przelaczKafelek(uklad, 'c', false).ukryte, ['b', 'c']);
  const pokazany = przelaczKafelek(uklad, 'b', true);
  assert.deepEqual(pokazany.ukryte, []);
  assert.deepEqual(pokazany.kolejnosc, ['a', 'c', 'd', 'b']);
  assert.equal(przelaczKafelek(uklad, 'zzz', true), uklad);
});
