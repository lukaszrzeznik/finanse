import type { Konto, Transakcja } from '../dane/typy.ts';
import { poprzedniDoTegoSamegoDnia } from './poprzedniDoTegoSamegoDnia.ts';
import { OKRESY_SREDNIEJ } from './stale.ts';
import { sumyOkresu } from './sumyOkresu.ts';
import type { Okres } from './typy.ts';

/** Średnie wydatki z poprzednich okresów (do tego samego dnia, gdy bieżący trwa); tylko okresy z danymi, null przy mniej niż dwóch. */
export function sredniaWydatkow(transakcje: Transakcja[], konta: Konto[], o: Okres, dzisIso: string): { srednia: number; okresy: number } | null {
  const wydatki: number[] = [];
  for (let n = 1; n <= OKRESY_SREDNIEJ; n++) {
    const s = sumyOkresu(transakcje, konta, poprzedniDoTegoSamegoDnia(o, dzisIso, n));
    if (s.liczba > 0) wydatki.push(s.wydatki);
  }
  if (wydatki.length < 2) return null;
  return { srednia: wydatki.reduce((a, b) => a + b, 0) / wydatki.length, okresy: wydatki.length };
}
