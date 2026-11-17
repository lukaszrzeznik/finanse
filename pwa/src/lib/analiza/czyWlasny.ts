import type { Konto, Transakcja } from '../dane/typy.ts';

/** Przelew własny: kontrahent to jedno z naszych kont. */
export const czyWlasny = (t: Transakcja, konta: Konto[]): boolean => konta.some((k) => k.nazwa === t.kontrahent);
