import assert from 'node:assert/strict';
import { test } from 'node:test';
import { polaczZBudzetami } from '../pwa/src/lib/budzety/polaczZBudzetami.ts';
import { tempoMiesiaca } from '../pwa/src/lib/budzety/tempoMiesiaca.ts';
import { zSzkicuBudzetu } from '../pwa/src/lib/budzety/zSzkicuBudzetu.ts';
import { KATEGORIE_DOMYSLNE } from '../pwa/src/lib/kategorie/domyslne.ts';
import type { WierszKategorii } from '../pwa/src/lib/kategorie/typy.ts';

const w = (kategoria: WierszKategorii['kategoria'], suma: number): WierszKategorii => ({ kategoria, nazwa: kategoria, suma, udzial: 0 });

test('tempo miesiąca: bieżący, przeszły i przyszły', () => {
  const dzis = new Date(2026, 10, 16); // 16 listopada, 30 dni
  const teraz = tempoMiesiaca('2026-11', dzis);
  assert.equal(Math.round(teraz.udzial * 1000), Math.round((16 / 30) * 1000));
  assert.equal(teraz.dniPozostalo, 15);
  assert.deepEqual(tempoMiesiaca('2026-10', dzis), { udzial: 1, dniPozostalo: 0 });
  assert.deepEqual(tempoMiesiaca('2026-12', dzis), { udzial: 0, dniPozostalo: 31 });
});

test('budżet: zostało, wykorzystanie, przekroczenie i kwota dzienna', () => {
  const tempo = { udzial: 0.5, dniPozostalo: 10 };
  const [a, b] = polaczZBudzetami([w('jedzenie', 300), w('transport', 250)], [{ kategoria: 'jedzenie', limit: 400 }, { kategoria: 'transport', limit: 200 }], tempo, KATEGORIE_DOMYSLNE);
  assert.equal(a?.zostalo, 100); assert.equal(a?.przekroczony, false); assert.equal(a?.dziennie, 10);
  assert.equal(b?.zostalo, -50); assert.equal(b?.przekroczony, true); assert.equal(b?.dziennie, null);
});

test('kategoria z budżetem, ale bez wydatków, też jest widoczna; limit null gdy brak budżetu', () => {
  const wynik = polaczZBudzetami([w('jedzenie', 10)], [{ kategoria: 'dom', limit: 1000 }], { udzial: 1, dniPozostalo: 0 }, KATEGORIE_DOMYSLNE);
  assert.equal(wynik.find((x) => x.kategoria === 'dom')?.zostalo, 1000);
  assert.equal(wynik.find((x) => x.kategoria === 'dom')?.nazwa, 'Dom i opłaty');
  assert.equal(wynik.find((x) => x.kategoria === 'jedzenie')?.limit, null);
});

test('walidacja budżetu: kategoria i limit', () => {
  assert.equal(zSzkicuBudzetu('jedzenie', '400', KATEGORIE_DOMYSLNE).ok, true);
  assert.equal(zSzkicuBudzetu('nieznana', '400', KATEGORIE_DOMYSLNE).ok, false);
  for (const l of ['', '0', 'abc', '-1', '5000000000']) assert.equal(zSzkicuBudzetu('dom', l, KATEGORIE_DOMYSLNE).ok, false, `limit "${l}"`);
});

test('budżet usuniętej kategorii jest pomijany', () => {
  assert.equal(polaczZBudzetami([], [{ kategoria: 'nie-ma-takiej', limit: 100 }], { udzial: 1, dniPozostalo: 0 }, KATEGORIE_DOMYSLNE).length, 0);
});
