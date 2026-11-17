import { ladnaNazwa } from '../format/ladnaNazwa.ts';
import { normalizuj } from '../kategorie/normalizuj.ts';
import type { Konto, Transakcja } from '../dane/typy.ts';
import { czyWlasny } from './czyWlasny.ts';

export type ZrodloWplywu = { klucz: string; nazwa: string; suma: number; ile: number; udzial: number };

const NIEZNANY = 'Nieznany nadawca';

/** Skąd wpływają pieniądze: wpływy dni od `od` do `doDnia` (włącznie) pogrupowane po nadawcy, bez przelewów własnych, od największego. */
export function zrodlaWplywow(transakcje: Transakcja[], konta: Konto[], od: string, doDnia: string): ZrodloWplywu[] {
  const grupy = new Map<string, { nazwa: string; suma: number; ile: number }>();
  let razem = 0;
  for (const t of transakcje) {
    if (t.kwota <= 0 || t.data < od || t.data > doDnia || czyWlasny(t, konta)) continue;
    const klucz = normalizuj(t.kontrahent) || 'nieznany';
    const g = grupy.get(klucz) ?? { nazwa: ladnaNazwa(t.kontrahent) || NIEZNANY, suma: 0, ile: 0 };
    g.suma = Math.round((g.suma + t.kwota) * 100) / 100;
    g.ile += 1;
    grupy.set(klucz, g);
    razem += t.kwota;
  }
  return [...grupy.entries()].map(([klucz, g]) => ({ klucz, ...g, udzial: razem > 0 ? g.suma / razem : 0 })).sort((a, b) => b.suma - a.suma);
}
