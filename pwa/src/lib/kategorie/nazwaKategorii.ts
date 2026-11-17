import type { DefinicjaKategorii, IdKategorii } from './typy.ts';

export const nazwaKategorii = (kategorie: DefinicjaKategorii[], id: IdKategorii): string => kategorie.find((k) => k.id === id)?.nazwa ?? id;
