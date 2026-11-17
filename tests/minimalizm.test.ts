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

test('domyślny Start jest minimalny: widoczne tylko wartość netto, konta, kategorie, cashflow, płatności i ostatnie operacje; brak fałszywego celu', () => {
  const widoczne = DOMYSLNA_KONFIGURACJA_KOKPITU.kolejnosc.filter((id) => !DOMYSLNA_KONFIGURACJA_KOKPITU.ukryte.includes(id));
  assert.deepEqual(widoczne, ['majatek', 'rachunki', 'kategorie', 'cashflow', 'platnosci', 'transakcje']);
  assert.equal(DOMYSLNA_KONFIGURACJA_KOKPITU, PRESET_MINIMALNY);
  assert.deepEqual(DOMYSLNA_KONFIGURACJA_KOKPITU.wlasne, []);
  assert.equal(PRESET_PELNY.ukryte.length, 0);
  assert.equal(new Set(PRESET_PELNY.kolejnosc).size, 15);
  assert.match(KLUCZ_KOKPITU, /v7$/); // nowy klucz: wszyscy dostają minimalny Start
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

test('ręczne wpisy gotówkowe są domyślnie włączone (Gotówka obok kont) i da się je wyłączyć', () => {
  assert.equal(DOMYSLNE.gotowka, true);
  assert.equal(parsujUstawienia({}).gotowka, true);
  assert.equal(parsujUstawienia({ gotowka: 'tak' }).gotowka, true); // nie-boolean wraca do domyślnej
  assert.equal(parsujUstawienia({ gotowka: false }).gotowka, false);
});

import { klasyfikujFilar } from '../pwa/src/lib/alokacja/klasyfikujFilar.ts';
import { sformatujCzas } from '../pwa/src/lib/format/sformatujCzas.ts';

test('filary: bez fałszywych trafień po podciągu, z polskimi znakami (ł)', () => {
  const f = (kontrahent: string) => klasyfikujFilar({ id: 'x', kontoUid: 'a', data: '2026-11-01', kwota: -10, kontrahent, opis: '', status: 'BOOK' });
  assert.equal(f('Bankomat PKO'), 'zycie'); // wypłata gotówki to nie koszt stały
  assert.equal(f('Mediaplus'), 'zycie');
  assert.equal(f('Giełda Papierów Wartościowych'), 'majatek');
  assert.equal(f('Spółdzielnia Mieszkaniowa'), 'stale');
  assert.equal(f('Rata kredytu'), 'stale');
  assert.equal(f('Lidl'), 'zycie');
});

test('czas po polsku: 1 rok, 2-4 lata, 22 lata, 25 lat, miesiące', () => {
  assert.equal(sformatujCzas(12), '1 rok');
  assert.equal(sformatujCzas(24), '2 lata');
  assert.equal(sformatujCzas(22 * 12), '22 lata');
  assert.equal(sformatujCzas(25 * 12 + 3), '25 lat i 3 mies.');
  assert.equal(sformatujCzas(8), '8 mies.');
  assert.equal(sformatujCzas(0), '0 mies.');
});

import { czyPustyKredyt } from '../pwa/src/lib/kredyt/czyPustyKredyt.ts';
import { obliczRate } from '../pwa/src/lib/kredyt/obliczRate.ts';
import { DOMYSLNY_KREDYT, PUSTY_KREDYT } from '../pwa/src/lib/kredyt/stale.ts';
import { symulujNadplate } from '../pwa/src/lib/kredyt/symulujNadplate.ts';
import { wybierzKredyt } from '../pwa/src/lib/kredyt/wybierzKredyt.ts';

test('kredyt: w trybie rzeczywistym domyślnie pusty (bez zmyślonych liczb), w demo przykładowy', () => {
  assert.equal(wybierzKredyt(null, false), PUSTY_KREDYT);
  assert.equal(wybierzKredyt(null, true), DOMYSLNY_KREDYT);
  assert.equal(czyPustyKredyt(PUSTY_KREDYT), true);
  assert.equal(czyPustyKredyt(DOMYSLNY_KREDYT), false);
});

test('symulacja "obniżenie raty": okres bez zmian, nowa rata = annuitet po nadpłacie, oszczędność dodatnia i realistyczna', () => {
  const w = symulujNadplate(DOMYSLNY_KREDYT, { miesiecznie: 3000, jednorazowo: 0, strategia: 'obnizenie_raty' });
  const k = DOMYSLNY_KREDYT;
  assert.equal(w.nowyOkresMiesiecy, k.pozostaloMiesiecy);
  assert.equal(w.zaoszczedzoneMiesiace, 0);
  assert.equal(w.nowaRata, Math.round(obliczRate(k.pozostalyKapital - 3000, k.oprocentowanieRoczne, k.pozostaloMiesiecy)));
  assert.ok(w.nowaRata < obliczRate(k.pozostalyKapital, k.oprocentowanieRoczne, k.pozostaloMiesiecy));
  assert.ok(w.zaoszczedzoneOdsetki > 0 && w.zaoszczedzoneOdsetki < 20000); // jedna nadpłata 3000 zł, a nie 330 tys.
});

test('symulacja "skrócenie okresu": +3000/mies. skraca do 102 mies. (13 lat i 6 mies. szybciej)', () => {
  const w = symulujNadplate(DOMYSLNY_KREDYT, { miesiecznie: 3000, jednorazowo: 0, strategia: 'skrocenie_okresu' });
  assert.equal(w.nowyOkresMiesiecy, 102);
  assert.equal(w.zaoszczedzonyCzasTekst, '13 lat i 6 mies.');
});

test('symulacja bez nadpłat i dla pustego kredytu nie daje śmieci (NaN)', () => {
  const zero = symulujNadplate(PUSTY_KREDYT, { miesiecznie: 1000, jednorazowo: 0, strategia: 'obnizenie_raty' });
  assert.ok(Object.values(zero).every((x) => typeof x !== 'number' || Number.isFinite(x)));
  const brak = symulujNadplate(DOMYSLNY_KREDYT, { miesiecznie: 0, jednorazowo: 0, strategia: 'obnizenie_raty' });
  assert.equal(brak.zaoszczedzoneOdsetki, 0);
});
