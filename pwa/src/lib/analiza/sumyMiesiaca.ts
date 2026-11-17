import type { Konto, Transakcja } from '../dane/typy.ts';
import { sumyZakresu } from './sumyZakresu.ts';
import type { SumyMiesiaca } from './typy.ts';

/** Sumy miesiąca do wskazanego dnia włącznie; liczba = ile transakcji weszło do sum. */
export function sumyMiesiaca(transakcje: Transakcja[], konta: Konto[], miesiac: string, doDnia = 31): SumyMiesiaca {
  return sumyZakresu(transakcje, konta, `${miesiac}-01`, `${miesiac}-${String(doDnia).padStart(2, '0')}`);
}
