export type FilarId = 'stale' | 'zycie' | 'majatek';

export type PozycjaFilaru = {
  id: FilarId;
  nazwa: string;
  kwota: number;
  udzial: number;
  opis: string;
};

export type PodsumowanieAlokacji = {
  wplywy: number;
  wydatkiCalkowite: number;
  filary: PozycjaFilaru[];
  staleKwota: number;
  zycieKwota: number;
  majatekKwota: number;
  /** Czysta wolna nadwyżka po kosztach życia i opłatach stałych. */
  wolnaNadwyzka: number;
};

export type MiesiecznyTrend = {
  miesiac: string;
  etykieta: string;
  wplywy: number;
  wydatki: number;
  nadwyzka: number;
  /** Stopa oszczędzania miesiąca w % (jedno źródło: sumy miesiąca); null bez wpływów. */
  stopaOszczedzania: number | null;
};
