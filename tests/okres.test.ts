import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Konto, Transakcja } from '../pwa/src/lib/dane/typy.ts';
import { sumyMiesiaca } from '../pwa/src/lib/analiza/sumyMiesiaca.ts';
import { analizaOkresu } from '../pwa/src/lib/okres/analizaOkresu.ts';
import { etykietaOkresu } from '../pwa/src/lib/okres/etykietaOkresu.ts';
import { kierunekSerii } from '../pwa/src/lib/okres/kierunekSerii.ts';
import { odmianaOkresu } from '../pwa/src/lib/okres/odmianaOkresu.ts';
import { okresDla } from '../pwa/src/lib/okres/okresDla.ts';
import { poprzedniDoTegoSamegoDnia } from '../pwa/src/lib/okres/poprzedniDoTegoSamegoDnia.ts';
import { przesunOkres } from '../pwa/src/lib/okres/przesunOkres.ts';
import { rozjazdyOkresu } from '../pwa/src/lib/okres/rozjazdyOkresu.ts';
import { sredniaWydatkow } from '../pwa/src/lib/okres/sredniaWydatkow.ts';
import { DOMYSLNY_PROG_ROZJAZDU } from '../pwa/src/lib/okres/stale.ts';
import { sumyOkresu } from '../pwa/src/lib/okres/sumyOkresu.ts';
import type { SumyOkresu } from '../pwa/src/lib/okres/typy.ts';
import { zestawienieOkresu } from '../pwa/src/lib/okres/zestawienieOkresu.ts';
import { KATEGORIE_DOMYSLNE } from '../pwa/src/lib/kategorie/domyslne.ts';
import { parsujUstawienia } from '../pwa/src/lib/ustawienia/parsujUstawienia.ts';
import { DOMYSLNE } from '../pwa/src/lib/ustawienia/stale.ts';

const konta: Konto[] = [{ uid: 'a', nazwa: 'Konto', ibanKoniec: '1', waluta: 'PLN', saldo: 0, saldoData: null }];
let n = 0;
const t = (data: string, kwota: number, kontrahent = 'Sklep'): Transakcja => ({ id: `t${n++}`, kontoUid: 'a', data, kwota, kontrahent, opis: '', status: 'BOOK' });
const sumy = (wplywy: number, wydatki: number, liczba = 1): SumyOkresu => ({ wplywy, wydatki, bilans: wplywy - wydatki, stopa: wplywy > 0 ? 0 : null, liczba });

test('okres: tydzień zaczyna się w poniedziałek, miesiąc i rok kalendarzowe', () => {
  assert.deepEqual(okresDla('tydzien', new Date(2026, 10, 17)), { gran: 'tydzien', od: '2026-11-16', do: '2026-11-22' }); // wtorek
  assert.deepEqual(okresDla('tydzien', new Date(2026, 10, 22)), { gran: 'tydzien', od: '2026-11-16', do: '2026-11-22' }); // niedziela
  assert.deepEqual(okresDla('miesiac', new Date(2026, 1, 10)), { gran: 'miesiac', od: '2026-02-01', do: '2026-02-28' });
  assert.deepEqual(okresDla('rok', new Date(2026, 5, 1)), { gran: 'rok', od: '2026-01-01', do: '2026-12-31' });
});

test('przesuwanie okresów przez przełom roku i lata przestępne', () => {
  assert.equal(przesunOkres(okresDla('miesiac', new Date(2026, 0, 15)), -1).od, '2025-12-01');
  assert.equal(przesunOkres(okresDla('miesiac', new Date(2026, 10, 15)), 3).od, '2027-02-01');
  assert.equal(przesunOkres(okresDla('miesiac', new Date(2028, 2, 5)), -1).do, '2028-02-29');
  assert.equal(przesunOkres(okresDla('tydzien', new Date(2026, 11, 30)), 1).od, '2027-01-04');
  assert.equal(przesunOkres(okresDla('rok', new Date(2026, 0, 1)), -2).od, '2024-01-01');
});

test('porównanie do tego samego dnia: trwający miesiąc i tydzień są ucinane, zamknięty nie', () => {
  const listopad = okresDla('miesiac', new Date(2026, 10, 17));
  assert.deepEqual(poprzedniDoTegoSamegoDnia(listopad, '2026-11-17'), { gran: 'miesiac', od: '2026-10-01', do: '2026-10-17' });
  assert.equal(poprzedniDoTegoSamegoDnia(listopad, '2026-12-05').do, '2026-10-31'); // listopad zamknięty
  const tydzien = okresDla('tydzien', new Date(2026, 10, 17));
  assert.deepEqual(poprzedniDoTegoSamegoDnia(tydzien, '2026-11-17'), { gran: 'tydzien', od: '2026-11-09', do: '2026-11-10' });
  const marzec = okresDla('miesiac', new Date(2026, 2, 31));
  assert.equal(poprzedniDoTegoSamegoDnia(marzec, '2026-03-30').do, '2026-02-28'); // krótszy luty nie wychodzi poza miesiąc
});

test('etykiety i odmiana po polsku', () => {
  assert.equal(etykietaOkresu(okresDla('tydzien', new Date(2026, 10, 17))), '16–22 lis 2026');
  assert.equal(etykietaOkresu(okresDla('tydzien', new Date(2026, 10, 30))), '30 lis – 6 gru 2026');
  assert.equal(etykietaOkresu(okresDla('miesiac', new Date(2026, 10, 1))), 'Listopad 2026');
  assert.equal(etykietaOkresu(okresDla('rok', new Date(2026, 3, 1))), '2026');
  assert.deepEqual([1, 2, 5, 12, 22].map((x) => odmianaOkresu(x, 'miesiac')), ['1 miesiąc', '2 miesiące', '5 miesięcy', '12 miesięcy', '22 miesiące']);
  assert.deepEqual([1, 3, 5].map((x) => odmianaOkresu(x, 'tydzien')), ['1 tydzień', '3 tygodnie', '5 tygodni']);
  assert.deepEqual([1, 2, 5].map((x) => odmianaOkresu(x, 'rok')), ['1 rok', '2 lata', '5 lat']);
});

test('zestawienie: ten sam fragment poprzedniego miesiąca, % zmiany, punkty procentowe dla stopy, brak roku temu = null', () => {
  const lista = [t('2026-10-05', 1000), t('2026-10-10', -400), t('2026-10-25', -300), t('2026-11-05', 1200), t('2026-11-10', -600)];
  const z = zestawienieOkresu(lista, konta, okresDla('miesiac', new Date(2026, 10, 17)), '2026-11-17');
  const wiersz = (k: string) => z.wiersze.find((w) => w.klucz === k);
  assert.deepEqual([wiersz('wplywy')?.teraz, wiersz('wplywy')?.poprzednio, wiersz('wplywy')?.zmiana], [1200, 1000, 20]);
  assert.deepEqual([wiersz('wydatki')?.teraz, wiersz('wydatki')?.poprzednio, wiersz('wydatki')?.zmiana], [600, 400, 50]); // 25.10 poza porównaniem
  assert.equal(wiersz('bilans')?.zmiana, 0);
  assert.equal(wiersz('stopa')?.zmiana, -10); // 50% vs 60%
  assert.equal(wiersz('wydatki')?.zmianaRok, null);
  assert.equal(z.trwa, true);
  assert.equal(z.maPoprzedni, true);
});

test('zestawienie: rok temu pojawia się dla miesięcy, gdy były dane; brak poprzedniego okresu nie wymyśla zmian', () => {
  const lista = [t('2025-11-05', 800), t('2025-11-10', -200), t('2026-11-05', 1000), t('2026-11-10', -300)];
  const z = zestawienieOkresu(lista, konta, okresDla('miesiac', new Date(2026, 10, 17)), '2026-11-17');
  assert.equal(z.wiersze.find((w) => w.klucz === 'wplywy')?.zmianaRok, 25);
  assert.equal(z.wiersze.find((w) => w.klucz === 'wydatki')?.zmianaRok, 50);
  assert.equal(z.wiersze.find((w) => w.klucz === 'wplywy')?.zmiana, null); // brak października
  assert.equal(z.maPoprzedni, false);
});

test('sumy okresu zgadzają się z sumami miesiąca (jedno źródło)', () => {
  const lista = [t('2026-11-01', 500), t('2026-11-30', -120.5), t('2026-12-01', -999), t('2026-10-31', 70)];
  const o = sumyOkresu(lista, konta, okresDla('miesiac', new Date(2026, 10, 10)));
  const m = sumyMiesiaca(lista, konta, '2026-11');
  assert.equal(o.wplywy, m.wplywy);
  assert.equal(o.wydatki, Math.abs(m.wydatki));
  assert.equal(o.bilans, m.bilans);
});

function seriaMiesiecy(wydatki: number[]): Transakcja[] {
  return wydatki.flatMap((w, i) => [t(`2026-${String(i + 7).padStart(2, '0')}-05`, 1000), t(`2026-${String(i + 7).padStart(2, '0')}-10`, -w)]);
}

test('kierunek: rosnące wydatki z rzędu, malejące, brak trendu i za mało historii', () => {
  const dzis = '2026-12-15';
  const okres = okresDla('miesiac', new Date(2026, 11, 15));
  const k = (wydatki: number[]) => analizaOkresu({ transakcje: seriaMiesiecy(wydatki), konta, kategorie: KATEGORIE_DOMYSLNE, reguly: [], okres, dzisIso: dzis, progRozjazdu: DOMYSLNY_PROG_ROZJAZDU }).kierunek;
  assert.deepEqual(k([100, 200, 300, 400, 500]), { tekst: 'Wydatki rosną 4 miesiące z rzędu.', ton: 'zly' });
  assert.deepEqual(k([500, 400, 300, 200, 100]), { tekst: 'Bilans rośnie 4 miesiące z rzędu.', ton: 'dobry' }); // bilans = 1000 - wydatki
  assert.equal(k([300, 100, 300, 100, 300]).ton, 'neutralny');
  assert.equal(k([100, 200]).tekst, 'Za mało historii, żeby ocenić kierunek.');
});

test('kierunek pomija trwający okres (jest niepełny) i pustą serię', () => {
  const punkt = (wydatki: number, niepelny = false) => ({ okres: okresDla('miesiac', new Date(2026, 0, 1)), etykieta: 'x', wplywy: 1000, wydatki, bilans: 1000 - wydatki, niepelny });
  assert.equal(kierunekSerii([punkt(100), punkt(200), punkt(300), punkt(10, true)], 'miesiac').tekst, 'Wydatki rosną 2 miesiące z rzędu.');
  assert.equal(kierunekSerii([], 'miesiac').ton, 'neutralny');
});

test('rozjazdy: wydatki ponad wpływy, odchylenie od średniej względem progu z ustawień, brak historii = cisza', () => {
  assert.deepEqual(rozjazdyOkresu({ gran: 'miesiac', teraz: sumy(1000, 1000), srednia: null, prog: 0.15 }), []);
  assert.equal(rozjazdyOkresu({ gran: 'miesiac', teraz: sumy(1000, 1200), srednia: null, prog: 0.15 })[0]?.ton, 'zly');
  assert.deepEqual(rozjazdyOkresu({ gran: 'tydzien', teraz: sumy(0, 300), srednia: null, prog: 0.15 }), []); // tydzień bez pensji to nie rozjazd
  const powyzej = rozjazdyOkresu({ gran: 'miesiac', teraz: sumy(5000, 1500), srednia: { srednia: 1000, okresy: 3 }, prog: 0.15 });
  assert.equal(powyzej[0]?.tekst, 'Wydatki o 50% powyżej Twojej średniej z ostatnich 3 miesięcy.');
  assert.equal(rozjazdyOkresu({ gran: 'miesiac', teraz: sumy(5000, 1100), srednia: { srednia: 1000, okresy: 3 }, prog: 0.15 }).length, 0);
  assert.equal(rozjazdyOkresu({ gran: 'miesiac', teraz: sumy(5000, 1100), srednia: { srednia: 1000, okresy: 3 }, prog: 0.05 }).length, 1);
  const tydzien = rozjazdyOkresu({ gran: 'tydzien', teraz: sumy(5000, 500), srednia: { srednia: 1000, okresy: 2 }, prog: 0.15 })[0];
  assert.equal(tydzien?.ton, 'dobry');
  assert.equal(tydzien?.tekst, 'Wydatki o 50% poniżej Twojej średniej z ostatnich 2 tygodni.');
  assert.equal(rozjazdyOkresu({ gran: 'rok', teraz: sumy(9, 9000), srednia: { srednia: 1000, okresy: 4 }, prog: 0.15 })[1]?.tekst, 'Wydatki o 800% powyżej Twojej średniej z ostatnich 4 lat.');
});

test('średnia wydatków wymaga co najmniej dwóch poprzednich okresów z danymi', () => {
  const okres = okresDla('miesiac', new Date(2026, 10, 17));
  assert.equal(sredniaWydatkow([t('2026-10-05', -100)], konta, okres, '2026-11-17'), null);
  const s = sredniaWydatkow([t('2026-10-05', -100), t('2026-09-05', -300)], konta, okres, '2026-11-17');
  assert.deepEqual(s, { srednia: 200, okresy: 2 });
});

test('ruchy kategorii: największa zmiana pierwsza, drobiazgi odsiane, nowa kategoria bez procentu', () => {
  const lista = [t('2026-10-05', -100, 'Biedronka'), t('2026-11-05', -300, 'Biedronka'), t('2026-10-06', -1000, 'Czynsz spółdzielnia'), t('2026-11-06', -1001, 'Czynsz spółdzielnia')];
  const a = analizaOkresu({ transakcje: lista, konta, kategorie: KATEGORIE_DOMYSLNE, reguly: [], okres: okresDla('miesiac', new Date(2026, 10, 17)), dzisIso: '2026-11-17', progRozjazdu: 0.15 });
  assert.equal(a.ruchy[0]?.roznica, 200);
  assert.equal(a.ruchy[0]?.procent, 200);
  assert.ok(a.ruchy.every((r) => r.roznica !== 1)); // zmiana o 1 zł z 1000 to drobiazg
});

test('próg rozjazdu jest ustawieniem: poprawny zostaje, błędny wraca do domyślnego, wartość jest ograniczona', () => {
  assert.equal(parsujUstawienia({ progRozjazdu: 0.3 }).progRozjazdu, 0.3);
  assert.equal(parsujUstawienia({ progRozjazdu: 'x' }).progRozjazdu, DOMYSLNE.progRozjazdu);
  assert.equal(parsujUstawienia({ progRozjazdu: 9 }).progRozjazdu, 0.5);
});

test('analiza: bez poprzedniego okresu nie ma ruchów kategorii (nie wszystko jest "nowe")', () => {
  const a = analizaOkresu({ transakcje: [t('2026-11-05', -300, 'Biedronka')], konta, kategorie: KATEGORIE_DOMYSLNE, reguly: [], okres: okresDla('miesiac', new Date(2026, 10, 17)), dzisIso: '2026-11-17', progRozjazdu: 0.15 });
  assert.equal(a.zestawienie.maPoprzedni, false);
  assert.deepEqual(a.ruchy, []);
});
