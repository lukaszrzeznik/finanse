export type Cykliczna = { kontrahent: string; kwota: number; dzien: number; nastepna: string };
export type Podsumowanie = { wplywy: number; wydatki: number; bilans: number };
export type MiesiacAnalizy = Podsumowanie & { miesiac: string };
export type AnalizaMiesiecy = {
  miesiace: MiesiacAnalizy[]; biezacy: MiesiacAnalizy; poprzedni: MiesiacAnalizy;
  niepelny: boolean; zmianaProcent: number | null; stopaOszczedzania: number | null;
};
