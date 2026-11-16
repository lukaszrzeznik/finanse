export type FormaOpodatkowania = 'ryczalt_12' | 'ryczalt_8_5' | 'liniowy_19' | 'skala';

export type ProfilB2B = {
  formaOpodatkowania: FormaOpodatkowania;
  stawkaVat: number; // np. 23 (%)
  miesiecznyZus: number; // np. 2200 (PLN)
  stawkaDniowka: number; // np. 1500 (PLN netto za dzień)
  celRunwayMiesiace: number; // np. 6 (miesięcy)
};

export type WynikPodatkowB2B = {
  dochodFakturyNetto: number;
  kwotaVat: number;
  podatekDochodowy: number;
  zus: number;
  calkowityBuforSkarbowki: number;
  prawdziweCzystePieniadze: number;
  dniDoPrzelewuPodatkowego: number;
};

export type WynikRunway = {
  miesiecznyBurnRate: number;
  plynneSrodki: number;
  miesiaceWolnosci: number;
  poziomTekst: string;
  brakDoKolejnegoPoziomu: number;
  kolejnyCelMiesiace: number;
};

export type WynikArbitrazu = {
  oprocentowanieKredytu: number;
  ekwiwalentGieldowyBrutto: number;
  oczekiwanaStopaETF: number;
  realnaStopaETFPoBelce: number;
  przewagaNadplatyProcent: number;
  rekomendacja: 'nadplacaj_kredyt' | 'inwestuj_rynek' | 'balans';
  uzasadnienie: string;
};
