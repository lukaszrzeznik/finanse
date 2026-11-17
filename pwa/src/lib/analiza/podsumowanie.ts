import type { Konto, Transakcja } from '../dane/typy.ts';
import { czyWlasny } from './czyWlasny.ts';
import type { Podsumowanie } from './typy.ts';

export function podsumowanie(transakcje: Transakcja[], konta: Konto[], miesiac: string): Podsumowanie {
  let wplywy = 0, wydatki = 0;
  for (const t of transakcje) {
    if (!t.data.startsWith(miesiac) || czyWlasny(t, konta)) continue;
    if (t.kwota > 0) wplywy += t.kwota; else wydatki += t.kwota;
  }
  return { wplywy, wydatki, bilans: wplywy + wydatki };
}
