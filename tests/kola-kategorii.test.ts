import assert from 'node:assert/strict';
import { test } from 'node:test';
import { grupujKategorie } from '../pwa/src/lib/kategorie/grupujKategorie.ts';
import { segmentyKola } from '../pwa/src/lib/kategorie/segmentyKola.ts';
import type { WierszKategorii } from '../pwa/src/lib/kategorie/typy.ts';

const w = (id: string, suma: number, udzial: number): WierszKategorii => ({ kategoria: id, nazwa: id.toUpperCase(), suma, udzial });

test('wykres kołowy: do limitu bez zmian, powyżej reszta łączy się w "Pozostałe" z poprawną sumą i udziałem', () => {
  const trzy = [w('a', 50, 0.5), w('b', 30, 0.3), w('c', 20, 0.2)];
  assert.equal(grupujKategorie(trzy, 6).length, 3);
  const wiele = [w('a', 40, 0.4), w('b', 25, 0.25), w('c', 15, 0.15), w('d', 10, 0.1), w('e', 6, 0.06), w('f', 4, 0.04)];
  const g = grupujKategorie(wiele, 4);
  assert.deepEqual(g.map((x) => x.klucz), ['a', 'b', 'c', 'pozostale']);
  const reszta = g[3];
  assert.equal(reszta?.suma, 20);
  assert.ok(Math.abs((reszta?.udzial ?? 0) - 0.2) < 1e-9);
  assert.equal(reszta?.kategoria, null);
  assert.equal(g.reduce((s, x) => s + x.suma, 0), 100);
  assert.deepEqual(grupujKategorie([], 6), []);
});

test('segmenty koła: długości i przesunięcia składają się na cały obwód, przerwa nie daje ujemnych kresek', () => {
  const s = segmentyKola([0.5, 0.25, 0.25], 100, 2);
  assert.deepEqual(s.map((x) => x.przesuniecie), [0, 50, 75]);
  assert.deepEqual(s.map((x) => x.dlugosc), [48, 23, 23]);
  assert.equal(segmentyKola([1], 100, 2)[0]?.dlugosc, 100); // jeden wycinek bez przerwy
  assert.equal(segmentyKola([0.001, 0.999], 100, 2)[0]?.dlugosc, 0);
});

test('rozmiar sumy w kole: krótka kwota ma pełny rozmiar, długa jest zmniejszana, ale nie poniżej minimum', async () => {
  const { rozmiarSumyKola } = await import('../pwa/src/lib/kategorie/rozmiarSumyKola.ts');
  assert.equal(rozmiarSumyKola('0,00 zł'), 13);
  assert.ok(rozmiarSumyKola('14 966,16 zł') < 10, 'kwota z pięcioma cyframi musi być mniejsza');
  assert.ok(rozmiarSumyKola('14 966,16 zł') >= rozmiarSumyKola('1 234 567,89 zł'), 'dłuższa kwota nie jest większa od krótszej');
  assert.equal(rozmiarSumyKola('123 456 789 012,34 zł'), 7);
  assert.equal(rozmiarSumyKola(''), 13);
});
