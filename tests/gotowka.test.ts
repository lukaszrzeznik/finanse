import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Transakcja } from '../pwa/src/lib/dane/typy.ts';
import { czyDataPoprawna } from '../pwa/src/lib/gotowka/czyDataPoprawna.ts';
import { kontoGotowki } from '../pwa/src/lib/gotowka/kontoGotowki.ts';
import type { Szkic } from '../pwa/src/lib/gotowka/typy.ts';
import { zSzkicu } from '../pwa/src/lib/gotowka/zSzkicu.ts';

const szkic = (n: Partial<Szkic> = {}): Szkic => ({ rodzaj: 'wydatek', kwota: '12,50', data: '2026-11-10', kontrahent: 'Kiosk', opis: '', ...n });
const DZIS = '2026-11-16';

test('wydatek dostaje minus, wpływ plus; przecinek i kropka jako separator', () => {
  const w = zSzkicu(szkic(), DZIS);
  assert.ok(w.ok && w.pozycja.kwota === -12.5);
  const p = zSzkicu(szkic({ rodzaj: 'wplyw', kwota: '100.5' }), DZIS);
  assert.ok(p.ok && p.pozycja.kwota === 100.5);
});

test('kwota z tysiącami i twardą spacją jest poprawna', () => {
  const w = zSzkicu(szkic({ kwota: '1 234,56' }), DZIS);
  assert.ok(w.ok && w.pozycja.kwota === -1234.56);
});

test('odrzuca zero, tekst, ujemne, więcej niż 2 miejsca i zbyt duże kwoty', () => {
  for (const k of ['0', '0,00', 'abc', '-5', '', '1,234', '1e3', '2000000000']) assert.equal(zSzkicu(szkic({ kwota: k }), DZIS).ok, false, `kwota "${k}"`);
});

test('daty: przyszłość i nieistniejący dzień są odrzucone, dziś przechodzi', () => {
  assert.equal(zSzkicu(szkic({ data: '2026-11-17' }), DZIS).ok, false);
  assert.equal(zSzkicu(szkic({ data: '2026-02-31' }), DZIS).ok, false);
  assert.equal(zSzkicu(szkic({ data: '' }), DZIS).ok, false);
  assert.equal(zSzkicu(szkic({ data: DZIS }), DZIS).ok, true);
  assert.equal(czyDataPoprawna('2028-02-29'), true);
  assert.equal(czyDataPoprawna('2027-02-29'), false);
});

test('białe znaki są przycinane, zbyt długie teksty odrzucone', () => {
  const w = zSzkicu(szkic({ kontrahent: '  Kiosk  ', opis: ' bułki ' }), DZIS);
  assert.ok(w.ok && w.pozycja.kontrahent === 'Kiosk' && w.pozycja.opis === 'bułki');
  assert.equal(zSzkicu(szkic({ kontrahent: 'x'.repeat(121) }), DZIS).ok, false);
  assert.equal(zSzkicu(szkic({ opis: 'x'.repeat(301) }), DZIS).ok, false);
});

test('saldo Gotówki to suma pozycji bez błędów zmiennoprzecinkowych', () => {
  const t = (kwota: number): Transakcja => ({ id: String(kwota), kontoUid: 'gotowka', data: '2026-11-01', kwota, kontrahent: '', opis: '', status: 'RĘCZNA' });
  assert.equal(kontoGotowki([t(0.1), t(0.2), t(-0.05)]).saldo, 0.25);
  assert.equal(kontoGotowki([]).saldo, 0);
  assert.equal(kontoGotowki([]).nazwa, 'Gotówka');
});
