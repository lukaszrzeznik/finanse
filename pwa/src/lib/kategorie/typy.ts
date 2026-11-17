/** Stabilny identyfikator kategorii (nie zmienia się po zmianie nazwy, więc budżety i reguły się nie psują). */
export type IdKategorii = string;
export type DefinicjaKategorii = { id: IdKategorii; nazwa: string; slowa: string[] };
/** Reguła z poprawki użytkownika: kontrahent (znormalizowany) -> kategoria. Ma pierwszeństwo przed słowami kluczowymi. */
export type Regula = { kontrahent: string; kategoria: IdKategorii };
export type WierszKategorii = { kategoria: IdKategorii; nazwa: string; suma: number; udzial: number };
/** Wycinek wykresu kołowego; kategoria = null dla zbiorczych "Pozostałe". */
export type WierszKola = { klucz: string; nazwa: string; suma: number; udzial: number; kategoria: IdKategorii | null };
