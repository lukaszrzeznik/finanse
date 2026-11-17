import type { IdKategorii, WierszKategorii } from '../kategorie/typy.ts';

export type Budzet = { kategoria: IdKategorii; limit: number };
export type Tempo = { udzial: number; dniPozostalo: number };
/** Wiersz kategorii z danymi budżetu (limit = null, gdy budżetu nie ustawiono). */
export type WierszBudzetu = WierszKategorii & { limit: number | null; zostalo: number | null; wykorzystanie: number | null; przekroczony: boolean; dziennie: number | null };
export type WynikBudzetu = { ok: true; budzet: Budzet } | { ok: false; blad: string };
