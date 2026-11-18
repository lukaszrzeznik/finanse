/** Stabilny identyfikator kategorii (nie zmienia się po zmianie nazwy, więc budżety i reguły się nie psują). */
export type IdKategorii = string;
/** Grupa główna kategorii (np. "Zdrowie i sport"): kategorie są jej podkategoriami. */
export type IdGrupy = string;
export type DefinicjaGrupy = { id: IdGrupy; nazwa: string };
export type DefinicjaKategorii = { id: IdKategorii; nazwa: string; slowa: string[]; grupa?: IdGrupy };
/** Reguła z poprawki użytkownika: kontrahent (znormalizowany) -> kategoria. Ma pierwszeństwo przed słowami kluczowymi. */
export type Regula = { kontrahent: string; kategoria: IdKategorii };
export type WierszKategorii = { kategoria: IdKategorii; nazwa: string; suma: number; udzial: number };
/** Wycinek wykresu kołowego; kategoria = null dla zbiorczych "Pozostałe". */
export type WierszKola = { klucz: string; nazwa: string; suma: number; udzial: number; kategoria: IdKategorii | null };

/** Sprzedawca (klucz z `kluczSprzedawcy`) z jego wydatkami, które nie mają jeszcze kategorii; `kategoria` i `powod` to podpowiedź uczenia się. */
export type GrupaSprzedawcy = { klucz: string; etykieta: string; ile: number; suma: number; kategoria: IdKategorii | null; powod: string };
/** `auto`: kategorie ustalone samodzielnie (pewne), `nieznane`: do ręcznego rozstrzygnięcia, `reguly`: reguły z `auto` gotowe do użycia obok reguł użytkownika. */
export type Rozstrzygniecia = { auto: GrupaSprzedawcy[]; nieznane: GrupaSprzedawcy[]; reguly: Regula[] };
/** Wygląd kategorii w wyborze: znak (ikona) i numer koloru 1..8 (null = neutralny). */
export type KafelekKategorii = { znak: string; kolor: number | null };
