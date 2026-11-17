import type { IdKategorii } from '../kategorie/typy.ts';
import type { Budzet } from './typy.ts';

/** Limit kategorii jako tekst do pola formularza ("250", "99,5"); pusty, gdy budżetu nie ma. */
export const limitTekst = (budzety: Budzet[], k: IdKategorii): string => String(budzety.find((b) => b.kategoria === k)?.limit ?? '').replace('.', ',');
