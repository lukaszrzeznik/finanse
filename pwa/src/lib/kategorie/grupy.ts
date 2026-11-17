import { normalizuj } from './normalizuj.ts';
import { slugKategorii } from './slugKategorii.ts';
import { ID_GRUPY_INNE, MAX_GRUP, MAX_NAZWA } from './stale.ts';
import type { DefinicjaGrupy, IdGrupy } from './typy.ts';

export type WynikGrup = { ok: true; grupy: DefinicjaGrupy[] } | { ok: false; blad: string };

const sprawdz = (nazwa: string, grupy: DefinicjaGrupy[], pomin: IdGrupy | null): string | null => {
  const n = nazwa.trim();
  if (n === '') return 'Podaj nazwę grupy.';
  if (n.length > MAX_NAZWA) return `Nazwa może mieć najwyżej ${MAX_NAZWA} znaków.`;
  if (grupy.some((g) => g.id !== pomin && normalizuj(g.nazwa) === normalizuj(n))) return 'Grupa o takiej nazwie już istnieje.';
  return null;
};

/** Dodaje grupę przed "Inne" (które zostaje ostatnie). */
export function dodajGrupe(grupy: DefinicjaGrupy[], nazwa: string): WynikGrup {
  const blad = sprawdz(nazwa, grupy, null);
  if (blad) return { ok: false, blad };
  if (grupy.length >= MAX_GRUP) return { ok: false, blad: `Maksymalnie ${MAX_GRUP} grup.` };
  const nowa = { id: slugKategorii(`g ${nazwa}`, grupy.map((g) => g.id)), nazwa: nazwa.trim() };
  return { ok: true, grupy: [...grupy.filter((g) => g.id !== ID_GRUPY_INNE), nowa, ...grupy.filter((g) => g.id === ID_GRUPY_INNE)] };
}

export function zmienNazweGrupy(grupy: DefinicjaGrupy[], id: IdGrupy, nazwa: string): WynikGrup {
  if (id === ID_GRUPY_INNE) return { ok: false, blad: 'Grupa "Inne" ma stałą nazwę.' };
  const blad = sprawdz(nazwa, grupy, id);
  return blad ? { ok: false, blad } : { ok: true, grupy: grupy.map((g) => (g.id === id ? { ...g, nazwa: nazwa.trim() } : g)) };
}

/** Usuwa grupę (poza "Inne"); jej kategorie wpadają do "Inne" przy odczycie. */
export const usunGrupe = (grupy: DefinicjaGrupy[], id: IdGrupy): DefinicjaGrupy[] => (id === ID_GRUPY_INNE ? grupy : grupy.filter((g) => g.id !== id));
