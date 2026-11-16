export type IdKafelkaSystemowego =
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

export type RodzajWlasnegoKafelka = 'cel' | 'aktywo' | 'notatka';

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
