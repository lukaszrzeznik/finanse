import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Konto, Transakcja } from '../pwa/src/lib/dane/typy.ts';
import { sumyMiesiaca } from '../pwa/src/lib/analiza/sumyMiesiaca.ts';
import { zmianaProcentowa } from '../pwa/src/lib/analiza/zmianaProcentowa.ts';
import { zmianyOkresow } from '../pwa/src/lib/analiza/zmianyOkresow.ts';
import { generujTransakcje } from '../pwa/src/lib/demo/generujTransakcje.ts';
import { KONTA_DEMO } from '../pwa/src/lib/demo/stale.ts';
import { DOMYSLNA_KONFIGURACJA_KOKPITU, KLUCZ_KOKPITU } from '../pwa/src/lib/kafelki/stale.ts';
import { PRESET_MINIMALNY, PRESET_PELNY } from '../pwa/src/lib/kafelki/presety.ts';
import { KATEGORIE_DOMYSLNE } from '../pwa/src/lib/kategorie/domyslne.ts';
import { kategoria } from '../pwa/src/lib/kategorie/kategoria.ts';
import { DOMYSLNE } from '../pwa/src/lib/ustawienia/stale.ts';
import { parsujUstawienia } from '../pwa/src/lib/ustawienia/parsujUstawienia.ts';

const konta: Konto[] = [{ uid: 'a', nazwa: 'Konto', ibanKoniec: '1', waluta: 'PLN', saldo: 0, saldoData: null }];
const t = (data: string, kwota: number, kontrahent = 'X'): Transakcja => ({ id: `${data}${kwota}`, kontoUid: 'a', data, kwota, kontrahent, opis: '', status: 'BOOK' });

test('domyślny Start jest minimalny: widoczne tylko konta, płatności i ostatnie operacje; brak fałszywego celu', () => {
  const widoczne = DOMYSLNA_KONFIGURACJA_KOKPITU.kolejnosc.filter((id) => !DOMYSLNA_KONFIGURACJA_KOKPITU.ukryte.includes(id));
  assert.deepEqual(widoczne, ['rachunki', 'platnosci', 'transakcje']);
  assert.equal(DOMYSLNA_KONFIGURACJA_KOKPITU, PRESET_MINIMALNY);
  assert.deepEqual(DOMYSLNA_KONFIGURACJA_KOKPITU.wlasne, []);
  assert.equal(PRESET_PELNY.ukryte.length, 0);
  assert.equal(new Set(PRESET_PELNY.kolejnosc).size, 10);
  assert.match(KLUCZ_KOKPITU, /v4$/); // nowy klucz: wszyscy dostają minimalny Start
});

test('zmiana procentowa: wzrost, spadek, zero i brak odniesienia', () => {
  assert.equal(zmianaProcentowa(120, 100), 20);
  assert.equal(zmianaProcentowa(80, 100), -20);
  assert.equal(zmianaProcentowa(100, 100), 0);
  assert.equal(zmianaProcentowa(50, 0), null);
  assert.equal(zmianaProcentowa(Number.NaN, 10), null);
  assert.equal(zmianaProcentowa(-50, -100), 50); // mniej strat = poprawa względem |odniesienia|
});

test('m/m i r/r z danych: bez historii rok temu odznaka r/r jest null, nie wymyślona', () => {
  const dzis = new Date(2026, 10, 16);
  const lista = [t('2026-10-05', 1000), t('2026-10-10', -400), t('2026-11-05', 1200), t('2026-11-10', -600), t('2026-11-20', -999)];
  const z = zmianyOkresow(lista, konta, '2026-11', dzis);
  assert.equal(z.rr, null);
  assert.equal(z.mm?.wplywy, 20);
  assert.equal(z.mm?.wydatki, 50); // 20.11 jest po dzisiejszym dniu (16), więc nie wchodzi do porównania
  assert.equal(sumyMiesiaca(lista, konta, '2026-11', 16).wydatki, -600);
});

test('r/r pojawia się, gdy rok temu są dane', () => {
  const dzis = new Date(2026, 10, 16);
  const z = zmianyOkresow([t('2025-11-05', -200), t('2026-11-05', -300), t('2026-10-05', -300)], konta, '2026-11', dzis);
  assert.equal(z.rr?.wydatki, 50);
  assert.equal(z.mm?.wydatki, 0);
});

test('demo zawiera restauracje, kawę i kino w bieżącym miesiącu, a kategorie je rozpoznają', () => {
  const dzis = new Date(2026, 10, 16);
  const biezace = generujTransakcje(dzis).filter((x) => x.data.startsWith('2026-11'));
  const kat = (nazwa: string) => biezace.filter((x) => x.kontrahent === nazwa).map((x) => kategoria(x, KATEGORIE_DOMYSLNE, []));
  assert.deepEqual(kat('Restauracja Pod Lipą'), ['restauracje']);
  assert.deepEqual(kat('Starbucks'), ['restauracje']);
  assert.deepEqual(kat('Kino Helios'), ['rozrywka']);
  assert.equal(KONTA_DEMO('x').length, 2);
});

test('wyjścia w demo nie udają płatności cyklicznych (zmienna kwota)', () => {
  const kwoty = generujTransakcje(new Date(2026, 10, 16)).filter((x) => x.kontrahent === 'Starbucks').map((x) => x.kwota);
  assert.ok(new Set(kwoty).size > 1);
});

test('ręczne wpisy gotówkowe są domyślnie wyłączone i włączają się tylko jawnie', () => {
  assert.equal(DOMYSLNE.gotowka, false);
  assert.equal(parsujUstawienia({}).gotowka, false);
  assert.equal(parsujUstawienia({ gotowka: 'tak' }).gotowka, false);
  assert.equal(parsujUstawienia({ gotowka: true }).gotowka, true);
});
