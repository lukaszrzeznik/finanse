import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DEFINICJE_KAFELKOW } from '../pwa/src/lib/kafelki/stale.ts';
import { nazwaKafelka } from '../pwa/src/lib/kafelki/nazwaKafelka.ts';

test('nazwy kafelków: każdy kafelek ma jedną, polską nazwę bez emoji i anglicyzmów z dawnych nagłówków', () => {
  for (const [id, nazwa] of DEFINICJE_KAFELKOW) {
    assert.equal(nazwaKafelka(id), nazwa);
    assert.doesNotMatch(nazwa, /[\u{1F300}-\u{1FAFF}☀-➿]/u, `emoji w nazwie ${id}`);
    assert.doesNotMatch(nazwa, /F-You|Free Cash Flow|Freedom Velocity/i, `anglicyzm w nazwie ${id}`);
  }
  assert.equal(new Set(DEFINICJE_KAFELKOW.map(([, n]) => n)).size, DEFINICJE_KAFELKOW.length);
});
