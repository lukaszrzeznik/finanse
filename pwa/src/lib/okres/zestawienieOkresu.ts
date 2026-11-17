import { zmianaProcentowa } from '../analiza/zmianaProcentowa.ts';
import type { Konto, Transakcja } from '../dane/typy.ts';
import { czyTrwa, poprzedniDoTegoSamegoDnia } from './poprzedniDoTegoSamegoDnia.ts';
import { sumyOkresu } from './sumyOkresu.ts';
import type { KluczWiersza, Okres, SumyOkresu, WierszZestawienia, Zestawienie } from './typy.ts';

const KLUCZE: KluczWiersza[] = ['wplywy', 'wydatki', 'bilans', 'stopa'];
const wartosc = (s: SumyOkresu, k: KluczWiersza): number | null => s[k];

/** Różnica: procentowa dla kwot, w punktach procentowych dla stopy; null bez odniesienia. */
function zmiana(klucz: KluczWiersza, teraz: SumyOkresu, odniesienie: SumyOkresu | null): number | null {
  if (!odniesienie || odniesienie.liczba === 0) return null;
  const a = wartosc(teraz, klucz), b = wartosc(odniesienie, klucz);
  if (a === null || b === null) return null;
  return klucz === 'stopa' ? Math.round((a - b) * 10) / 10 : zmianaProcentowa(a, b);
}

/** Okres kontra poprzedni (ten sam fragment, gdy bieżący trwa) oraz, dla miesięcy, kontra rok temu. Brak danych odniesienia = null. */
export function zestawienieOkresu(transakcje: Transakcja[], konta: Konto[], o: Okres, dzisIso: string): Zestawienie {
  const teraz = sumyOkresu(transakcje, konta, o);
  const poprzedni = sumyOkresu(transakcje, konta, poprzedniDoTegoSamegoDnia(o, dzisIso));
  const rokTemu = o.gran === 'miesiac' ? sumyOkresu(transakcje, konta, poprzedniDoTegoSamegoDnia({ ...o }, dzisIso, 12)) : null;
  const maPoprzedni = poprzedni.liczba > 0;
  const wiersze: WierszZestawienia[] = KLUCZE.map((klucz) => ({
    klucz, teraz: wartosc(teraz, klucz), poprzednio: maPoprzedni ? wartosc(poprzedni, klucz) : null,
    zmiana: zmiana(klucz, teraz, poprzedni), zmianaRok: zmiana(klucz, teraz, rokTemu),
  }));
  return { wiersze, trwa: czyTrwa(o, dzisIso), maPoprzedni };
}

