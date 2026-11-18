import assert from 'node:assert/strict';
import { test } from 'node:test';
import { KATEGORIE_DOMYSLNE } from '../pwa/src/lib/kategorie/domyslne.ts';
import { dodajGrupe, usunGrupe, zmienNazweGrupy } from '../pwa/src/lib/kategorie/grupy.ts';
import { GRUPY_DOMYSLNE } from '../pwa/src/lib/kategorie/grupyDomyslne.ts';
import { parsujGrupy } from '../pwa/src/lib/kategorie/parsujGrupy.ts';
import { parsujKategorie } from '../pwa/src/lib/kategorie/parsujKategorie.ts';
import { ID_GRUPY_INNE, MAX_GRUP } from '../pwa/src/lib/kategorie/stale.ts';
import { grupujWgGrup } from '../pwa/src/lib/kategorie/wgGrup.ts';
import { DOMYSLNE } from '../pwa/src/lib/ustawienia/stale.ts';
import { parsujUstawienia } from '../pwa/src/lib/ustawienia/parsujUstawienia.ts';

const w = (kategoria: string, suma: number, poprzednio = 0) => ({ kategoria, suma, poprzednio });

test('domyślne grupy: kilka grup głównych, "Inne" ostatnia, a każda kategoria ma istniejącą grupę', () => {
  const ids = new Set(GRUPY_DOMYSLNE.map((g) => g.id));
  assert.ok(GRUPY_DOMYSLNE.length >= 5 && GRUPY_DOMYSLNE.length <= 10);
  assert.equal(GRUPY_DOMYSLNE.at(-1)?.id, ID_GRUPY_INNE);
  assert.ok(KATEGORIE_DOMYSLNE.every((k) => k.grupa !== undefined && ids.has(k.grupa)));
});

test('grupowanie: podkategorie sumują się w grupy, udziały dają 1, zmiana liczona z poprzedniego okresu, największa grupa pierwsza', () => {
  const wynik = grupujWgGrup([w('sport', 100, 50), w('zdrowie', 50, 50), w('restauracje', 300, 400), w('inne', 10)], KATEGORIE_DOMYSLNE, GRUPY_DOMYSLNE);
  assert.deepEqual(wynik.map((g) => [g.grupa, g.suma]), [['g-jedzenie', 300], ['g-zdrowie', 150], ['g-inne', 10]]);
  assert.equal(wynik[1]?.procent, 50);
  assert.deepEqual(wynik[1]?.pozycje.map((p) => p.kategoria), ['sport', 'zdrowie']);
  assert.equal(Math.round(wynik.reduce((s, g) => s + g.udzial, 0) * 1000) / 1000, 1);
});

test('grupowanie: kategoria bez grupy albo z usuniętą grupą wpada do "Inne"', () => {
  const kat = [{ id: 'a', nazwa: 'A', slowa: [] }, { id: 'b', nazwa: 'B', slowa: [], grupa: 'g-nie-ma' }];
  assert.deepEqual(grupujWgGrup([w('a', 5), w('b', 7)], kat, GRUPY_DOMYSLNE).map((g) => [g.grupa, g.suma]), [[ID_GRUPY_INNE, 12]]);
});

test('grupy: dodanie przed "Inne", zmiana nazwy, duplikaty, limit i usuwanie (poza "Inne")', () => {
  const dodane = dodajGrupe(GRUPY_DOMYSLNE, 'Hobby');
  assert.ok(dodane.ok);
  const lista = dodane.ok ? dodane.grupy : [];
  assert.equal(lista.at(-1)?.id, ID_GRUPY_INNE);
  assert.equal(lista.at(-2)?.nazwa, 'Hobby');
  assert.equal(dodajGrupe(lista, 'hobby').ok, false);
  assert.equal(dodajGrupe(lista, '  ').ok, false);
  assert.equal(zmienNazweGrupy(lista, 'g-dom', 'Rachunki').ok, true);
  assert.equal(zmienNazweGrupy(lista, 'g-dom', 'Hobby').ok, false);
  assert.equal(usunGrupe(lista, 'g-dom').some((g) => g.id === 'g-dom'), false);
  assert.equal(usunGrupe(lista, ID_GRUPY_INNE).length, lista.length);
  let pelna = GRUPY_DOMYSLNE;
  for (let i = 0; pelna.length < MAX_GRUP; i++) { const r = dodajGrupe(pelna, `G${i}`); if (r.ok) pelna = r.grupy; else break; }
  assert.equal(dodajGrupe(pelna, 'Jeszcze jedna').ok, false);
});

test('parsowanie: grupy i pole grupa kategorii przechodzą zapis, śmieci dają domyślne, a "Inne" jest zawsze', () => {
  assert.deepEqual(parsujGrupy(null), GRUPY_DOMYSLNE);
  assert.deepEqual(parsujGrupy([{ id: 'x', nazwa: 'X' }, { id: 5 }, { id: 'x', nazwa: 'Dup' }]).map((g) => g.id), ['x', ID_GRUPY_INNE]);
  const k = parsujKategorie([{ id: 'a', nazwa: 'A', slowa: [], grupa: 'x' }, { id: 'b', nazwa: 'B', slowa: [] }]);
  assert.equal(k.find((x) => x.id === 'a')?.grupa, 'x');
  assert.equal(k.find((x) => x.id === 'b')?.grupa, undefined);
  // stary zapis bez grupy: kategoria domyślna dostaje swoją grupę po id (migracja), własna zostaje bez grupy
  const stare = parsujKategorie([{ id: 'jedzenie', nazwa: 'Jedzenie', slowa: [] }, { id: 'moja', nazwa: 'Moja', slowa: [] }]);
  assert.equal(stare.find((x) => x.id === 'jedzenie')?.grupa, 'g-jedzenie');
  assert.equal(stare.find((x) => x.id === 'moja')?.grupa, undefined);
  assert.equal(zmienNazweGrupy(GRUPY_DOMYSLNE, ID_GRUPY_INNE, 'Cokolwiek').ok, false);
  const u = parsujUstawienia(JSON.parse(JSON.stringify({ ...DOMYSLNE, grupy: [{ id: 'q', nazwa: 'Q' }] })));
  assert.deepEqual(u.grupy.map((g) => g.id), ['q', ID_GRUPY_INNE]);
  assert.deepEqual(parsujUstawienia({}).grupy, GRUPY_DOMYSLNE);
});
