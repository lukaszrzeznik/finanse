export type Cykliczna = { kontrahent: string; kwota: number; dzien: number; nastepna: string };
export type Podsumowanie = { wplywy: number; wydatki: number; bilans: number };
export type SumyMiesiaca = Podsumowanie & { liczba: number };
/** Zmiana w % względem okresu odniesienia (null = brak danych do porównania). */
export type Zmiany = { wplywy: number | null; wydatki: number | null; bilans: number | null };
export type ZmianyOkresow = { mm: Zmiany | null; rr: Zmiany | null };
export type MiesiacAnalizy = Podsumowanie & { miesiac: string };
export type AnalizaMiesiecy = {
  miesiace: MiesiacAnalizy[]; biezacy: MiesiacAnalizy; poprzedni: MiesiacAnalizy;
  niepelny: boolean; zmianaProcent: number | null; stopaOszczedzania: number | null;
};
