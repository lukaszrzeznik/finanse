import assert from 'node:assert/strict';
import { test } from 'node:test';
import { kierunekPrzesuniecia, KOLEJNOSC_EKRANOW, sasiedniEkran } from '../pwa/src/lib/nawigacja/przesuwanie.ts';

test('kolejność widoków: Transakcje i Kategorie sąsiadują, końce listy i Hipoteka nie mają sąsiada', () => {
  assert.deepEqual(KOLEJNOSC_EKRANOW, ['start', 'transakcje', 'kategorie', 'analiza', 'plan']);
  assert.equal(sasiedniEkran('transakcje', 1), 'kategorie');
  assert.equal(sasiedniEkran('kategorie', -1), 'transakcje');
  assert.equal(sasiedniEkran('kategorie', 1), 'analiza');
  assert.equal(sasiedniEkran('start', -1), null);
  assert.equal(sasiedniEkran('plan', 1), null);
  assert.equal(sasiedniEkran('hipoteka', 1), null);
});

test('gest: wyraźne poziome przesunięcie zmienia widok, a krótkie, wolne, pionowe i spod krawędzi nie', () => {
  const S = 400;
  assert.equal(kierunekPrzesuniecia(-120, 10, 200, 200, S), 1);
  assert.equal(kierunekPrzesuniecia(120, -10, 200, 200, S), -1);
  assert.equal(kierunekPrzesuniecia(-40, 0, 200, 200, S), 0);
  assert.equal(kierunekPrzesuniecia(-120, 90, 200, 200, S), 0);
  assert.equal(kierunekPrzesuniecia(-120, 0, 1200, 200, S), 0);
  assert.equal(kierunekPrzesuniecia(120, 0, 200, 5, S), 0);
  assert.equal(kierunekPrzesuniecia(-120, 0, 200, 395, S), 0);
});
