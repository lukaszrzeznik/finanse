/** Mapuje nieznane wiersze przez strażnika i odrzuca niepoprawne. */
export const zbierz = <T,>(wiersze: unknown, mapuj: (x: unknown) => T | null): T[] => (Array.isArray(wiersze) ? wiersze : []).map(mapuj).filter((x): x is T => x !== null);
