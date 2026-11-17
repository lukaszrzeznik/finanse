import type { Konto, Transakcja } from '../dane/typy.ts';
import { czyWlasny } from './czyWlasny.ts';
import type { SumyMiesiaca } from './typy.ts';

/** Jedyne źródło sum wpływów i wydatków: dni od `od` do `do` włącznie (RRRR-MM-DD), bez przelewów własnych, w groszach. */
export function sumyZakresu(transakcje: Transakcja[], konta: Konto[], od: string, doDnia: string): SumyMiesiaca {
  let wplywy = 0, wydatki = 0, liczba = 0;
  for (const t of transakcje) {
    if (t.data < od || t.data > doDnia || czyWlasny(t, konta)) continue;
    liczba++;
    if (t.kwota > 0) wplywy += Math.round(t.kwota * 100); else wydatki += Math.round(t.kwota * 100);
  }
  return { wplywy: wplywy / 100, wydatki: wydatki / 100, bilans: (wplywy + wydatki) / 100, liczba };
}
