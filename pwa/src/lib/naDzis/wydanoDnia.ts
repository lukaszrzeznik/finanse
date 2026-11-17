import type { Konto, Transakcja } from '../dane/typy.ts';
import { czyWlasny } from '../analiza/czyWlasny.ts';

/** Suma wydatków (dodatnia liczba, bez przelewów własnych) z jednego dnia w formacie RRRR-MM-DD. */
export function wydanoDnia(transakcje: Transakcja[], konta: Konto[], dzien: string): number {
  let grosze = 0;
  for (const t of transakcje) {
    if (t.data === dzien && t.kwota < 0 && !czyWlasny(t, konta)) grosze += Math.round(-t.kwota * 100);
  }
  return grosze / 100;
}
