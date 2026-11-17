export type IdKafelkaSystemowego =
  | 'na_dzis'
  | 'kategorie'
  | 'cashflow'
  | 'koperty'
  | 'subskrypcje'
  | 'majatek'
  | 'runway'
  | 'kredyt'
  | 'podatki'
  | 'nadwyzka'
  | 'czas_wolnosc'
  | 'rachunki'
  | 'retencja'
  | 'platnosci'
  | 'transakcje';

export const RODZAJE_KAFELKOW = ['cel', 'aktywo', 'notatka'] as const;
export type RodzajWlasnegoKafelka = (typeof RODZAJE_KAFELKOW)[number];

export type WlasnyKafelek = {
  id: string;
  tytul: string;
  rodzaj: RodzajWlasnegoKafelka;
  wartoscAktualna?: number;
  wartoscDocelowa?: number;
  tekst?: string;
  podtytul?: string;
};

export type KonfiguracjaKokpitu = {
  kolejnosc: string[];
  ukryte: string[];
  wlasne: WlasnyKafelek[];
};
