import type { WynikRunway } from './typy.ts';

export function obliczRunway(
  plynneSrodki: number,
  kosztyStaleZycia: number,
  rataKredytu: number,
): WynikRunway {
  const miesiecznyBurnRate = Math.max(1, Math.round(kosztyStaleZycia + rataKredytu));
  const suroweMiesiace = plynneSrodki / miesiecznyBurnRate;
  const miesiaceWolnosci = Math.round(suroweMiesiace * 10) / 10;

  let poziomTekst = 'Tarcza w budowie';
  let kolejnyCelMiesiace = 3;

  if (miesiaceWolnosci >= 12) {
    poziomTekst = 'F-You Money (Pełna Niezależność)';
    kolejnyCelMiesiace = 24;
  } else if (miesiaceWolnosci >= 6) {
    poziomTekst = 'Żelazny Spokój';
    kolejnyCelMiesiace = 12;
  } else if (miesiaceWolnosci >= 3) {
    poziomTekst = 'Tarcza Ochronna';
    kolejnyCelMiesiace = 6;
  }

  const docelowaPoduszka = kolejnyCelMiesiace * miesiecznyBurnRate;
  const brakDoKolejnegoPoziomu = Math.max(0, Math.round(docelowaPoduszka - plynneSrodki));

  return {
    miesiecznyBurnRate,
    plynneSrodki,
    miesiaceWolnosci,
    poziomTekst,
    brakDoKolejnegoPoziomu,
    kolejnyCelMiesiace,
  };
}
