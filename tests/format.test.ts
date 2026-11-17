import assert from 'node:assert/strict';
import { test } from 'node:test';
import { kwota } from '../pwa/src/lib/format/kwota.ts';

const nbsp = (s: string): string => s.replace(/\u00a0/g, ' ');

test('kwota: skrajne wartości z katalogu break-ui (zero, ujemne, duże, ułamki zmiennoprzecinkowe)', () => {
  assert.equal(nbsp(kwota(0)), '0,00 zł');
  assert.equal(nbsp(kwota(-42.5)), '-42,50 zł');
  assert.equal(nbsp(kwota(1284)), '1 284,00 zł');
  assert.equal(nbsp(kwota(12_345_678.9)), '12 345 678,90 zł');
  assert.equal(nbsp(kwota(0.1 + 0.2)), '0,30 zł');
  assert.equal(nbsp(kwota(-0.004)), '0,00 zł'); // bez "-0,00"
});

test('kwota: NaN, Infinity i brak wartości nie wyświetlają śmieci', () => {
  assert.equal(kwota(Number.NaN), '—');
  assert.equal(kwota(Number.POSITIVE_INFINITY), '—');
});

import { liczbaSlow } from '../pwa/src/lib/format/liczbaSlow.ts';

test('odmiana "słowo": 1, 2-4, 5+, nastki i 22', () => {
  assert.equal(liczbaSlow(1), '1 słowo');
  assert.equal(liczbaSlow(3), '3 słowa');
  assert.equal(liczbaSlow(5), '5 słów');
  assert.equal(liczbaSlow(12), '12 słów');
  assert.equal(liczbaSlow(22), '22 słowa');
  assert.equal(liczbaSlow(0), '0 słów');
});

test('kwota zachowuje walutę rachunku zamiast podpisywać EUR jako złote', () => {
 assert.match(kwota(100,'EUR'),/EUR|€/);
 assert.doesNotMatch(kwota(100,'EUR'),/zł/);
});
