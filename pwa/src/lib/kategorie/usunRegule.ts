import type { Regula } from './typy.ts';

/** Usuwa regułę kontrahenta; transakcje wracają do dopasowania po słowach kluczowych. */
export const usunRegule = (reguly: Regula[], kontrahent: string): Regula[] => reguly.filter((r) => r.kontrahent !== kontrahent);
