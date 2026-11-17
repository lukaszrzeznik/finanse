import type { Konto, Transakcja } from '../dane/typy.ts';
import { sumyMiesiaca } from '../analiza/sumyMiesiaca.ts';
import { przesunMiesiac } from '../miesiac/przesunMiesiac.ts';
import { MIESIACE_SREDNIEJ } from './stale.ts';

/** Średnie wpływy z poprzednich pełnych miesięcy, w których coś wpłynęło (0, gdy brak historii). */
export function sredniWplyw(transakcje: Transakcja[], konta: Konto[], miesiac: string): number {
  const wplywy: number[] = [];
  for (let i = 1; i <= MIESIACE_SREDNIEJ; i++) {
    const w = sumyMiesiaca(transakcje, konta, przesunMiesiac(miesiac, -i)).wplywy;
    if (w > 0) wplywy.push(w);
  }
  return wplywy.length ? wplywy.reduce((s, w) => s + w, 0) / wplywy.length : 0;
}
