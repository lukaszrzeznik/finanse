export type Granulacja = 'tydzien' | 'miesiac' | 'rok';

/** Okres w dniach RRRR-MM-DD, obie granice włącznie. */
export type Okres = { gran: Granulacja; od: string; do: string };

/** Sumy okresu; wydatki jako liczba dodatnia (łatwiej porównywać), stopa oszczędzania w % albo null bez wpływów. */
export type SumyOkresu = { wplywy: number; wydatki: number; bilans: number; stopa: number | null; liczba: number };

export type KluczWiersza = 'wplywy' | 'wydatki' | 'bilans' | 'stopa';

export type WierszZestawienia = {
  klucz: KluczWiersza;
  teraz: number | null;
  poprzednio: number | null;
  /** Zmiana w % (dla stopy: w punktach procentowych) względem poprzedniego okresu; null = brak odniesienia. */
  zmiana: number | null;
  /** To samo względem roku temu (tylko miesiące i tylko gdy rok temu były dane). */
  zmianaRok: number | null;
};

export type Zestawienie = { wiersze: WierszZestawienia[]; trwa: boolean; maPoprzedni: boolean };

export type PunktSerii = { okres: Okres; etykieta: string; wplywy: number; wydatki: number; bilans: number; niepelny: boolean };

export type Ton = 'dobry' | 'zly' | 'neutralny';
export type Komunikat = { tekst: string; ton: Ton };

export type RuchKategorii = { nazwa: string; teraz: number; poprzednio: number; roznica: number; procent: number | null };

export type AnalizaOkresu = {
  okres: Okres;
  etykieta: string;
  zestawienie: Zestawienie;
  seria: PunktSerii[];
  kierunek: Komunikat;
  rozjazdy: Komunikat[];
  ruchy: RuchKategorii[];
};
