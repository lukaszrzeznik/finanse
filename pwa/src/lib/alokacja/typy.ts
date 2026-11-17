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
  /** Procent wpływów, który zasilił majątek (inwestycje, oszczędności + nadpłata kapitału). */
  retencjaProcent: number;
  /** Czysta wolna nadwyżka po kosztach życia i opłatach stałych. */
  wolnaNadwyzka: number;
};

export type MiesiecznyTrend = {
  miesiac: string;
  etykieta: string;
  wplywy: number;
  wydatki: number;
  nadwyzka: number;
  retencjaProcent: number;
};

export type ZapisanyRytual = {
  dataZatwierdzenia: string;
  miesiac: string;
  wplyw: number;
  nadplataKredytu: number;
  inwestycjePoduszka: number;
  portfelWolny: number;
};

export type WynikRytualu = {
  wplyw: number;
  kosztyBazy: number;
  nadwyzka: number;
  nadplataKredytu: number;
  inwestycjePoduszka: number;
  portfelWolny: number;
  zaoszczedzoneOdsetki: number;
  zaoszczedzoneMiesiace: number;
  zaoszczedzonyCzasTekst: string;
};
