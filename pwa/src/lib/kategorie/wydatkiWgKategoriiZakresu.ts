import { czyWlasny } from '../analiza/czyWlasny.ts';
import type { Konto, Transakcja } from '../dane/typy.ts';
import { kategoria } from './kategoria.ts';
import { nazwaKategorii } from './nazwaKategorii.ts';
import type { DefinicjaKategorii, IdKategorii, Regula, WierszKategorii } from './typy.ts';

/** Wydatki dni od `od` do `do` włącznie według kategorii (bez przelewów własnych i wpływów), od największej. */
export function wydatkiWgKategoriiZakresu(transakcje: Transakcja[], konta: Konto[], od: string, doDnia: string, kategorie: DefinicjaKategorii[], reguly: Regula[]): WierszKategorii[] {
  const sumy = new Map<IdKategorii, number>();
  let razem = 0;
  for (const t of transakcje) {
    if (t.kwota >= 0 || t.data < od || t.data > doDnia || czyWlasny(t, konta)) continue;
    const k = kategoria(t, kategorie, reguly);
    sumy.set(k, (sumy.get(k) ?? 0) + -t.kwota);
    razem += -t.kwota;
  }
  return [...sumy.entries()].map(([k, suma]) => ({ kategoria: k, nazwa: nazwaKategorii(kategorie, k), suma, udzial: razem > 0 ? suma / razem : 0 })).sort((a, b) => b.suma - a.suma);
}
