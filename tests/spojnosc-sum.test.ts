import assert from 'node:assert/strict';
import { test } from 'node:test';
import { analizaMiesiecy } from '../pwa/src/lib/analiza/analizaMiesiecy.ts';
import { sumyMiesiaca } from '../pwa/src/lib/analiza/sumyMiesiaca.ts';
import { obliczAlokacje } from '../pwa/src/lib/alokacja/obliczAlokacje.ts';
import { generujTransakcje } from '../pwa/src/lib/demo/generujTransakcje.ts';
import { KONTA_DEMO } from '../pwa/src/lib/demo/stale.ts';
import { liczKapital } from '../pwa/src/lib/kapital/liczKapital.ts';
import { DOMYSLNE } from '../pwa/src/lib/ustawienia/stale.ts';

const dzis = new Date(2026, 10, 16);
const transakcje = generujTransakcje(dzis);
const konta = KONTA_DEMO('2026-11-16');

test('wpływy tego samego miesiąca są identyczne w sumach, analizie, alokacji i kapitale', () => {
  for (const miesiac of ['2026-08', '2026-09', '2026-10', '2026-11']) {
    const baza = sumyMiesiaca(transakcje, konta, miesiac).wplywy;
    const analiza = analizaMiesiecy(transakcje, konta, miesiac, dzis).biezacy.wplywy;
    const alokacja = obliczAlokacje(transakcje, konta, miesiac).wplywy;
    const kapital = liczKapital(transakcje, konta, miesiac, DOMYSLNE.kapital).wplywy;
    assert.equal(analiza, baza, `analiza ${miesiac}`);
    assert.equal(Math.round(alokacja * 100) / 100, baza, `alokacja ${miesiac}`);
    assert.equal(kapital, baza, `kapital ${miesiac}`);
  }
});

test('wydatki miesiąca: analiza i sumy zgadzają się co do grosza', () => {
  for (const miesiac of ['2026-09', '2026-10', '2026-11']) {
    assert.equal(analizaMiesiecy(transakcje, konta, miesiac, dzis).biezacy.wydatki, sumyMiesiaca(transakcje, konta, miesiac).wydatki, miesiac);
  }
});
