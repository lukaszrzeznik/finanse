import type { Transakcja } from '../dane/typy.ts';

/** Najstarszy miesiąc (RRRR-MM), w którym są transakcje; null, gdy nie ma żadnych. */
export function najstarszyMiesiac(transakcje: Transakcja[]): string | null {
  let wynik: string | null = null;
  for (const t of transakcje) {
    const m = t.data.slice(0, 7);
    if (/^\d{4}-\d{2}$/.test(m) && (wynik === null || m < wynik)) wynik = m;
  }
  return wynik;
}
