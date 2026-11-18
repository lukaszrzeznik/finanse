import { ladnaNazwa } from '../format/ladnaNazwa.ts';
import { etykietaSprzedawcy, kluczSprzedawcy } from '../kategorie/kluczSprzedawcy.ts';
import type { Konto, Transakcja } from '../dane/typy.ts';
import { czyWlasny } from './czyWlasny.ts';

export type OdbiorcaWydatku = { klucz: string; nazwa: string; suma: number; ile: number; udzial: number };

const NIEZNANY = 'Nieznany odbiorca';

/** Dokąd płyną pieniądze: wydatki od `od` do `doDnia` (włącznie) pogrupowane po odbiorcy, bez przelewów własnych, od największego. */
export function odbiorcyWydatkow(transakcje: Transakcja[], konta: Konto[], od: string, doDnia: string, limit = 10): OdbiorcaWydatku[] {
  const grupy = new Map<string, { nazwa: string; suma: number; ile: number }>();
  let razemWydatkow = 0;

  for (const t of transakcje) {
    if (t.kwota >= 0 || t.data < od || t.data > doDnia || czyWlasny(t, konta)) continue;
    const kwotaAbs = Math.abs(t.kwota);
    const klucz = kluczSprzedawcy(t) || 'nieznany';
    const surowaNazwa = etykietaSprzedawcy(t);
    const nazwa = ladnaNazwa(surowaNazwa) || NIEZNANY;
    const g = grupy.get(klucz) ?? { nazwa, suma: 0, ile: 0 };
    g.suma = Math.round((g.suma + kwotaAbs) * 100) / 100;
    g.ile += 1;
    grupy.set(klucz, g);
    razemWydatkow += kwotaAbs;
  }

  return [...grupy.entries()]
    .map(([klucz, g]) => ({ klucz, ...g, udzial: razemWydatkow > 0 ? g.suma / razemWydatkow : 0 }))
    .sort((a, b) => b.suma - a.suma)
    .slice(0, limit);
}
