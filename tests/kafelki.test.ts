import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parsujKokpit } from '../pwa/src/lib/kafelki/zarzadzajKokpitem.ts';
import { DOMYSLNA_KONFIGURACJA_KOKPITU } from '../pwa/src/lib/kafelki/stale.ts';

test('parsujKokpit: brak danych daje domyślną konfigurację', () => {
  const k = parsujKokpit(null);
  assert.deepEqual(k.ukryte, DOMYSLNA_KONFIGURACJA_KOKPITU.ukryte);
  assert.ok(k.kolejnosc.includes('majatek'));
  assert.ok(k.kolejnosc.includes('kredyt'));
});

test('parsujKokpit: filtruje nieznane kafelki i zachowuje własne', () => {
  const k = parsujKokpit({
    kolejnosc: ['nieznany', 'kredyt', 'majatek', 'moj-cel'],
    ukryte: ['rachunki'],
    wlasne: [{ id: 'moj-cel', tytul: 'Skarbonka', rodzaj: 'cel', wartoscAktualna: 5000, wartoscDocelowa: 10000 }],
  });

  assert.equal(k.kolejnosc[0], 'kredyt');
  assert.equal(k.kolejnosc[1], 'majatek');
  assert.equal(k.kolejnosc[2], 'moj-cel');
  assert.ok(!k.kolejnosc.includes('nieznany'));
  assert.equal(k.ukryte[0], 'rachunki');
  assert.equal(k.wlasne[0]?.id, 'moj-cel');
});
