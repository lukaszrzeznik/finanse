import { zmianaProcentowa } from '../analiza/zmianaProcentowa.ts';
import { ID_GRUPY_INNE, NAZWA_GRUPY_INNE } from './stale.ts';
import type { DefinicjaGrupy, DefinicjaKategorii, IdGrupy, IdKategorii } from './typy.ts';

type Pozycja = { kategoria: IdKategorii; suma: number; poprzednio?: number };
export type WierszGrupy<T extends Pozycja> = { grupa: IdGrupy; nazwa: string; suma: number; udzial: number; procent: number | null; pozycje: T[] };

/** Zbiera wiersze kategorii (podkategorie) w grupy główne; kategoria bez grupy albo z usuniętą grupą trafia do "Inne". Grupy od największej sumy. */
export function grupujWgGrup<T extends Pozycja>(wiersze: T[], kategorie: DefinicjaKategorii[], grupy: DefinicjaGrupy[]): WierszGrupy<T>[] {
  const znane = new Set(grupy.map((g) => g.id));
  const idGrupy = (kat: IdKategorii): IdGrupy => {
    const g = kategorie.find((k) => k.id === kat)?.grupa;
    return g && znane.has(g) ? g : ID_GRUPY_INNE;
  };
  const mapa = new Map<IdGrupy, { suma: number; poprzednio: number; pozycje: T[] }>();
  let razem = 0;
  for (const w of wiersze) {
    const id = idGrupy(w.kategoria);
    const g = mapa.get(id) ?? { suma: 0, poprzednio: 0, pozycje: [] };
    g.suma += w.suma;
    g.poprzednio += w.poprzednio ?? 0;
    g.pozycje.push(w);
    mapa.set(id, g);
    razem += w.suma;
  }
  return [...mapa.entries()]
    .map(([id, g]): WierszGrupy<T> => ({ grupa: id, nazwa: grupy.find((x) => x.id === id)?.nazwa ?? NAZWA_GRUPY_INNE, suma: Math.round(g.suma * 100) / 100, udzial: razem > 0 ? g.suma / razem : 0, procent: zmianaProcentowa(g.suma, g.poprzednio), pozycje: g.pozycje }))
    .sort((a, b) => b.suma - a.suma);
}
