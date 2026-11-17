import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parsujPodzialRytualu } from '../pwa/src/lib/alokacja/parsujPodzialRytualu.ts';
import { DOMYSLNY_PODZIAL_RYTUALU } from '../pwa/src/lib/alokacja/stale.ts';
import { wplywyPrzyciskow } from '../pwa/src/lib/alokacja/wplywyPrzyciskow.ts';
import { DEFINICJE_KAFELKOW } from '../pwa/src/lib/kafelki/stale.ts';
import { nazwaKafelka } from '../pwa/src/lib/kafelki/nazwaKafelka.ts';
import { parsujUstawienia } from '../pwa/src/lib/ustawienia/parsujUstawienia.ts';
import { DOMYSLNE } from '../pwa/src/lib/ustawienia/stale.ts';

test('szybkie kwoty rytuału powstają z danych (wokół proponowanego wpływu), a bez danych ich nie ma', () => {
  assert.deepEqual(wplywyPrzyciskow(0), []);
  assert.deepEqual(wplywyPrzyciskow(Number.NaN), []);
  assert.deepEqual(wplywyPrzyciskow(20000), [16000, 18000, 20000, 22000, 24000]);
  assert.ok(wplywyPrzyciskow(300).every((k) => k >= 500)); // nigdy poniżej kroku
  assert.equal(new Set(wplywyPrzyciskow(300)).size, wplywyPrzyciskow(300).length); // bez duplikatów
});

test('podział rytuału i cel retencji są ustawieniami: błędne wartości wracają do domyślnych, suma nie przekracza 100%', () => {
  assert.deepEqual(parsujPodzialRytualu(null), DOMYSLNY_PODZIAL_RYTUALU);
  assert.deepEqual(parsujPodzialRytualu({ nadplata: 60, inwestycje: 30 }), { nadplata: 60, inwestycje: 30 });
  assert.deepEqual(parsujPodzialRytualu({ nadplata: 80, inwestycje: 50 }), DOMYSLNY_PODZIAL_RYTUALU);
  assert.equal(parsujUstawienia({ celRetencji: 0.7 }).celRetencji, 0.7);
  assert.equal(parsujUstawienia({ celRetencji: 'dużo' }).celRetencji, DOMYSLNE.celRetencji);
  assert.equal(parsujUstawienia({ celRetencji: 9 }).celRetencji, 1);
});

test('nazwy kafelków: każdy kafelek ma jedną, polską nazwę bez emoji i anglicyzmów z dawnych nagłówków', () => {
  for (const [id, nazwa] of DEFINICJE_KAFELKOW) {
    assert.equal(nazwaKafelka(id), nazwa);
    assert.doesNotMatch(nazwa, /[\u{1F300}-\u{1FAFF}☀-➿]/u, `emoji w nazwie ${id}`);
    assert.doesNotMatch(nazwa, /F-You|Free Cash Flow|Freedom Velocity/i, `anglicyzm w nazwie ${id}`);
  }
  assert.equal(new Set(DEFINICJE_KAFELKOW.map(([, n]) => n)).size, DEFINICJE_KAFELKOW.length);
});
