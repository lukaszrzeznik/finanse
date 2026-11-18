import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parsujKredyt } from '../pwa/src/lib/kredyt/parsujKredyt.ts';
import { KLUCZ_KREDYTU, PUSTY_KREDYT } from '../pwa/src/lib/kredyt/stale.ts';
import { wybierzKredyt } from '../pwa/src/lib/kredyt/wybierzKredyt.ts';
import { parsujProfilB2B } from '../pwa/src/lib/executive/parsujProfilB2B.ts';
import { DOMYSLNY_PROFIL_B2B, KLUCZ_PROFILU_B2B } from '../pwa/src/lib/executive/stale.ts';
import { KLUCZ_KOKPITU } from '../pwa/src/lib/kafelki/stale.ts';
import { parsujUstawienia } from '../pwa/src/lib/ustawienia/parsujUstawienia.ts';
import { wczytajUstawienia } from '../pwa/src/lib/ustawienia/wczytajUstawienia.ts';
import { zapiszUstawienia } from '../pwa/src/lib/ustawienia/zapiszUstawienia.ts';
import { DOMYSLNE } from '../pwa/src/lib/ustawienia/stale.ts';

const kredyt = { kwotaPoczatkowa: 400000, pozostalyKapital: 300000, oprocentowanieRoczne: 6, pozostaloMiesiecy: 200, rataMiesieczna: 2800, wartoscNieruchomosci: 600000, dzienRaty: 10 };

function zPamiecia<T>(start: Record<string, string>, f: (p: Map<string, string>) => T): T {
  const pamiec = new Map(Object.entries(start));
  const poprzedni = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: (k: string) => pamiec.get(k) ?? null, setItem: (k: string, v: string) => pamiec.set(k, v), removeItem: (k: string) => pamiec.delete(k) } });
  try { return f(pamiec); } finally { if (poprzedni) Object.defineProperty(globalThis, 'localStorage', poprzedni); else Reflect.deleteProperty(globalThis, 'localStorage'); }
}

test('kredyt: poprawny zapis przechodzi, uszkodzony lub niepełny daje null i wtedy obowiązuje kredyt trybu', () => {
  assert.deepEqual(parsujKredyt(kredyt), kredyt);
  assert.equal(parsujKredyt({ ...kredyt, pozostalyKapital: 0 }), null);
  assert.equal(parsujKredyt('x'), null);
  assert.equal(wybierzKredyt(null), PUSTY_KREDYT);
  assert.deepEqual(wybierzKredyt(kredyt), kredyt);
});

test('profil B2B: błędne pola wracają do domyślnych, nie psują reszty', () => {
  assert.deepEqual(parsujProfilB2B(null), DOMYSLNY_PROFIL_B2B);
  const p = parsujProfilB2B({ formaOpodatkowania: 'liniowy_19', stawkaVat: 'abc', miesiecznyZus: 3000 });
  assert.equal(p.formaOpodatkowania, 'liniowy_19');
  assert.equal(p.stawkaVat, DOMYSLNY_PROFIL_B2B.stawkaVat);
  assert.equal(p.miesiecznyZus, 3000);
});

test('migracja: dawne osobne klucze trafiają do ustawień i są usuwane, a pole już zapisane w ustawieniach wygrywa', () => {
  const kokpit = { kolejnosc: ['rachunki', 'na_dzis'], ukryte: ['na_dzis'], wlasne: [] };
  zPamiecia({
    [KLUCZ_KREDYTU]: JSON.stringify(kredyt),
    [KLUCZ_PROFILU_B2B]: JSON.stringify({ miesiecznyZus: 3100 }),
    [KLUCZ_KOKPITU]: JSON.stringify(kokpit),
  }, (pamiec) => {
    const u = wczytajUstawienia('gosc');
    assert.deepEqual(u.kredyt, kredyt);
    assert.equal(u.profilB2B.miesiecznyZus, 3100);
    assert.ok(u.kokpit.ukryte.includes('na_dzis'));
    assert.deepEqual([...pamiec.keys()], []);
  });
  zPamiecia({ [KLUCZ_KREDYTU]: JSON.stringify(kredyt), 'finanse.ustawienia:gosc': JSON.stringify({ kredyt: { ...kredyt, rataMiesieczna: 1 } }) }, () => {
    assert.equal(wczytajUstawienia('gosc').kredyt?.rataMiesieczna, 1); // zapis w ustawieniach wygrywa ze starym kluczem
  });
});

test('jedno miejsce: układ Startu, kredyt i profil B2B zapisują się razem z ustawieniami i wracają przy odczycie', () => {
  zPamiecia({}, () => {
    const u = { ...DOMYSLNE, kredyt, profilB2B: { ...DOMYSLNE.profilB2B, stawkaDniowka: 2000 }, kokpit: { ...DOMYSLNE.kokpit, ukryte: ['koperty'] } };
    zapiszUstawienia(u, 'konto:probne');
    const w = wczytajUstawienia('konto:probne');
    assert.deepEqual(w.kredyt, kredyt);
    assert.equal(w.profilB2B.stawkaDniowka, 2000);
    assert.deepEqual(w.kokpit.ukryte, ['koperty']);
  });
  assert.deepEqual(parsujUstawienia({ kredyt: 5, kokpit: 'x', profilB2B: [] }).kredyt, null);
});

test('układ Startu: kafelek nieznany w zapisie dostaje domyślną widoczność (subskrypcje ukryte), a zapisane ukrycia zostają', async () => {
  const { parsujKokpit } = await import('../pwa/src/lib/kafelki/parsujKokpit.ts');
  const k = parsujKokpit({ kolejnosc: ['na_dzis', 'rachunki'], ukryte: ['rachunki'], wlasne: [] });
  assert.ok(k.ukryte.includes('rachunki'));
  assert.ok(k.ukryte.includes('subskrypcje'));
  assert.ok(!k.ukryte.includes('kategorie') && !k.ukryte.includes('majatek'));
});

test('kredyt z formularza (bez kwoty początkowej) przeżywa zapis i odczyt ustawień, a nie znika', () => {
  const zFormularza = { kwotaPoczatkowa: 0, pozostalyKapital: 400000, oprocentowanieRoczne: 6.5, pozostaloMiesiecy: 240, rataMiesieczna: 2800, wartoscNieruchomosci: 600000, dzienRaty: 1 };
  const odczytany = parsujKredyt(JSON.parse(JSON.stringify(zFormularza)));
  assert.equal(odczytany?.pozostalyKapital, 400000);
  assert.equal(odczytany?.kwotaPoczatkowa, 400000); // brak kwoty początkowej = pozostały kapitał
  zPamiecia({}, () => {
    zapiszUstawienia({ ...DOMYSLNE, kredyt: zFormularza }, 'konto:x');
    assert.equal(wczytajUstawienia('konto:x').kredyt?.pozostalyKapital, 400000);
  });
});

test('stare zapisy z usuniętymi polami (rytual, podzialRytualu, celRetencji) są przyjmowane i po cichu pomijane', () => {
  const u = parsujUstawienia({ celOszczedzania: 0.2, celRetencji: 0.6, rytual: { wplyw: 1 }, podzialRytualu: { nadplata: 50, inwestycje: 35 } });
  assert.equal(u.celOszczedzania, 0.2);
  assert.equal('celRetencji' in u, false);
  assert.equal('rytual' in u, false);
  assert.equal('podzialRytualu' in u, false);
});
