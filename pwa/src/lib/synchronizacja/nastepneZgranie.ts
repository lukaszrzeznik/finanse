import { GODZINY_CRONA_UTC } from './stale.ts';

/** Najbliższe automatyczne zgranie po chwili `po` (godziny z harmonogramu crona, UTC). */
export function nastepneZgranie(po: Date): Date {
  for (let dzien = 0; dzien <= 1; dzien++) {
    for (const g of GODZINY_CRONA_UTC) {
      const kandydat = new Date(Date.UTC(po.getUTCFullYear(), po.getUTCMonth(), po.getUTCDate() + dzien, g));
      if (kandydat.getTime() > po.getTime()) return kandydat;
    }
  }
  return new Date(Date.UTC(po.getUTCFullYear(), po.getUTCMonth(), po.getUTCDate() + 1, GODZINY_CRONA_UTC[0] ?? 6));
}
