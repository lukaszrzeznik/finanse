import assert from 'node:assert/strict';
import { test } from 'node:test';
import { klasyfikujFilar } from '../pwa/src/lib/alokacja/klasyfikujFilar.ts';
import { obliczAlokacje } from '../pwa/src/lib/alokacja/obliczAlokacje.ts';
import { obliczNetWorth } from '../pwa/src/lib/majatek/obliczNetWorth.ts';
import type { Konto, Transakcja } from '../pwa/src/lib/dane/typy.ts';
import type { ParametryKredytu } from '../pwa/src/lib/kredyt/typy.ts';

const konta: Konto[] = [
  { uid: 'a', nazwa: 'Konto osobiste', ibanKoniec: '1', waluta: 'PLN', saldo: 20000, saldoData: null },
  { uid: 'b', nazwa: 'Oszczędności', ibanKoniec: '2', waluta: 'PLN', saldo: 60000, saldoData: null },
];

const t = (id: string, kwota: number, kontrahent: string, opis = ''): Transakcja => ({
  id,
  kontoUid: 'a',
  data: '2026-11-10',
  kwota,
  kontrahent,
  opis,
  status: 'BOOK',
});

test('klasyfikujFilar: automatycznie rozpoznaje koszty stałe, majątek i życie', () => {
  assert.equal(klasyfikujFilar(t('1', -3850, 'Bank Millennium', 'Rata kredytu')), 'stale');
  assert.equal(klasyfikujFilar(t('2', -850, 'Wspólnota Mieszkaniowa', 'Czynsz')), 'stale');
  assert.equal(klasyfikujFilar(t('3', -5000, 'XTB Broker', 'Inwestycje ETF')), 'majatek');
  assert.equal(klasyfikujFilar(t('4', -200, 'Restauracja Belvedere', 'Kolacja')), 'zycie');
  assert.equal(klasyfikujFilar(t('5', -150, 'Biedronka', 'Zakupy')), 'zycie');
});

test('obliczAlokacje: liczy filary, retencję majątku i wolną nadwyżkę dla wysokich zarobków', () => {
  const transakcje: Transakcja[] = [
    t('1', 25000, 'Firma B2B', 'Wynagrodzenie kontrakt'),
    t('2', -4000, 'Bank Millennium', 'Rata kredytu'),
    t('3', -1000, 'Czynsz i media', 'Opłaty'),
    t('4', -3000, 'Restauracje i zakupy', 'Życie'),
    t('5', -6000, 'Konto oszczędnościowe', 'Inwestycje'),
  ];

  const alokacja = obliczAlokacje(transakcje, konta, '2026-11', 800);

  assert.equal(alokacja.wplywy, 25000);
  assert.equal(alokacja.staleKwota, 5000); // 4000 + 1000
  assert.equal(alokacja.zycieKwota, 3000);
  assert.equal(alokacja.majatekKwota, 6000);
  // Wolna nadwyżka: 25000 - 5000 - 3000 = 17000
  assert.equal(alokacja.wolnaNadwyzka, 17000);
  // Retencja: (6000 + 800 rata kapitałowa) / 25000 * 100 = 6800 / 25000 = 27%
  assert.equal(alokacja.retencjaProcent, 27);
});

test('obliczNetWorth: poprawnie sumuje płynne aktywa, kapitał własny nieruchomości i dług', () => {
  const kredyt: ParametryKredytu = {
    kwotaPoczatkowa: 600000,
    pozostalyKapital: 500000,
    oprocentowanieRoczne: 7.5,
    pozostaloMiesiecy: 240,
    rataMiesieczna: 4000,
    wartoscNieruchomosci: 850000,
    dzienRaty: 15,
  };

  const netWorth = obliczNetWorth(konta, kredyt);
  assert.equal(netWorth.plynneAktywa, 80000); // 20k + 60k
  assert.equal(netWorth.dlugHipoteczny, 500000);
  assert.equal(netWorth.wartoscNieruchomosci, 850000);
  assert.equal(netWorth.kapitalNieruchomosci, 350000); // 850k - 500k
  assert.equal(netWorth.majatekNetto, 430000); // 80k + 350k
});

test('obliczNetWorth: konta w obcych walutach nie są dodawane do złotówek, ale są policzone jako pominięte', () => {
  const pln = { uid: 'a', nazwa: 'PLN', ibanKoniec: '1', waluta: 'PLN', saldo: 1000, saldoData: null };
  const eur = { uid: 'b', nazwa: 'EUR', ibanKoniec: '2', waluta: 'EUR', saldo: 5000, saldoData: null };
  const kredyt = { kwotaPoczatkowa: 0, pozostalyKapital: 0, oprocentowanieRoczne: 0, pozostaloMiesiecy: 0, rataMiesieczna: 0, wartoscNieruchomosci: 0, dzienRaty: 1 };
  const n = obliczNetWorth([pln, eur], kredyt);
  assert.equal(n.plynneAktywa, 1000);
  assert.equal(n.majatekNetto, 1000);
  assert.equal(n.kontaWObcejWalucie, 1);
});
