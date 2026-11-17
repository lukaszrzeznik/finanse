import type { Konto, Transakcja } from '../dane/typy.ts';
import { czyWlasny } from './czyWlasny.ts';
import type { SumyMiesiaca } from './typy.ts';

/** Sumy miesiąca (bez przelewów własnych) do wskazanego dnia włącznie; liczba = ile transakcji weszło do sum. */
export function sumyMiesiaca(transakcje: Transakcja[], konta: Konto[], miesiac: string, doDnia = 31): SumyMiesiaca {
  let wplywy = 0, wydatki = 0, liczba = 0;
  for (const t of transakcje) {
    if (!t.data.startsWith(miesiac) || Number(t.data.slice(8, 10)) > doDnia || czyWlasny(t, konta)) continue;
    liczba++;
    if (t.kwota > 0) wplywy += Math.round(t.kwota * 100); else wydatki += Math.round(t.kwota * 100);
  }
  return { wplywy: wplywy / 100, wydatki: wydatki / 100, bilans: (wplywy + wydatki) / 100, liczba };
}
