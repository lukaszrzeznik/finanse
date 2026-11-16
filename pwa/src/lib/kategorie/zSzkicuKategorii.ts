import { normalizuj } from './normalizuj.ts';
import { parsujSlowa } from './parsujSlowa.ts';
import { slugKategorii } from './slugKategorii.ts';
import { MAX_KATEGORII, MAX_NAZWA } from './stale.ts';
import type { DefinicjaKategorii } from './typy.ts';

export type WynikKategorii = { ok: true; kategoria: DefinicjaKategorii } | { ok: false; blad: string };

/** Waliduje formularz kategorii. `edytowana` = id edytowanej kategorii (null przy dodawaniu). */
export function zSzkicuKategorii(nazwa: string, slowa: string, istniejace: DefinicjaKategorii[], edytowana: string | null): WynikKategorii {
  const n = nazwa.trim();
  if (n === '') return { ok: false, blad: 'Podaj nazwę kategorii.' };
  if (n.length > MAX_NAZWA) return { ok: false, blad: `Nazwa może mieć najwyżej ${MAX_NAZWA} znaków.` };
  if (istniejace.some((k) => k.id !== edytowana && normalizuj(k.nazwa) === normalizuj(n))) return { ok: false, blad: 'Kategoria o takiej nazwie już istnieje.' };
  if (edytowana === null && istniejace.length >= MAX_KATEGORII) return { ok: false, blad: `Maksymalnie ${MAX_KATEGORII} kategorii.` };
  const id = edytowana ?? slugKategorii(n, istniejace.map((k) => k.id));
  return { ok: true, kategoria: { id, nazwa: n, slowa: parsujSlowa(slowa) } };
}
