import type { DefinicjaKategorii, WierszKategorii } from '../kategorie/typy.ts';
import type { Budzet, Tempo, WierszBudzetu } from './typy.ts';

const LIMIT_WIDOCZNYCH = 5;

/** Dokleja limity do kategorii; pokazuje 5 największych wydatków oraz każdą kategorię z budżetem (nawet bez wydatków). Budżety usuniętych kategorii są pomijane. */
export function polaczZBudzetami(wiersze: WierszKategorii[], budzety: Budzet[], tempo: Tempo, kategorie: DefinicjaKategorii[]): WierszBudzetu[] {
  const limity = new Map(budzety.map((b) => [b.kategoria, b.limit]));
  const zWydatkami = new Set(wiersze.map((w) => w.kategoria));
  const bezWydatkow: WierszKategorii[] = budzety
    .filter((b) => !zWydatkami.has(b.kategoria))
    .flatMap((b) => { const k = kategorie.find((x) => x.id === b.kategoria); return k ? [{ kategoria: k.id, nazwa: k.nazwa, suma: 0, udzial: 0 }] : []; });
  return [...wiersze, ...bezWydatkow]
    .map((w): WierszBudzetu => {
      const limit = limity.get(w.kategoria) ?? null;
      if (limit === null) return { ...w, limit: null, zostalo: null, wykorzystanie: null, przekroczony: false, dziennie: null };
      const zostalo = Math.round((limit - w.suma) * 100) / 100;
      return { ...w, limit, zostalo, wykorzystanie: w.suma / limit, przekroczony: zostalo < 0, dziennie: tempo.dniPozostalo > 0 && zostalo > 0 ? zostalo / tempo.dniPozostalo : null };
    })
    .filter((w, i) => i < LIMIT_WIDOCZNYCH || w.limit !== null);
}
