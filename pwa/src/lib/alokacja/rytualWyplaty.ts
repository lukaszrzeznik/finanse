import { symulujNadplate } from '../kredyt/symulujNadplate.ts';
import type { ParametryKredytu } from '../kredyt/typy.ts';

export const KLUCZ_RYTUALU = 'finanse.rytual.alokacja';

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

export function obliczRytual(
  wplyw: number,
  kosztyBazy: number,
  procentNadplaty = 50,
  procentInwestycji = 35,
  kredyt?: ParametryKredytu,
): WynikRytualu {
  const nadwyzka = Math.max(0, wplyw - kosztyBazy);

  const nadplataKredytu = Math.round((nadwyzka * procentNadplaty) / 100);
  const inwestycjePoduszka = Math.round((nadwyzka * procentInwestycji) / 100);
  const portfelWolny = Math.max(0, nadwyzka - nadplataKredytu - inwestycjePoduszka);

  let zaoszczedzoneOdsetki = 0;
  let zaoszczedzoneMiesiace = 0;
  let zaoszczedzonyCzasTekst = '0 mies.';

  if (kredyt && nadplataKredytu > 0) {
    const sym = symulujNadplate(kredyt, {
      miesiecznie: nadplataKredytu,
      jednorazowo: 0,
      strategia: 'skrocenie_okresu',
    });
    zaoszczedzoneOdsetki = sym.zaoszczedzoneOdsetki;
    zaoszczedzoneMiesiace = sym.zaoszczedzoneMiesiace;
    zaoszczedzonyCzasTekst = sym.zaoszczedzonyCzasTekst;
  }

  return {
    wplyw,
    kosztyBazy,
    nadwyzka,
    nadplataKredytu,
    inwestycjePoduszka,
    portfelWolny,
    zaoszczedzoneOdsetki,
    zaoszczedzoneMiesiace,
    zaoszczedzonyCzasTekst,
  };
}

export function wczytajRytual(): ZapisanyRytual | null {
  try {
    const raw = localStorage.getItem(KLUCZ_RYTUALU);
    if (!raw) return null;
    return JSON.parse(raw) as ZapisanyRytual;
  } catch {
    return null;
  }
}

export function zapiszRytual(r: ZapisanyRytual): void {
  try {
    localStorage.setItem(KLUCZ_RYTUALU, JSON.stringify(r));
  } catch {
    // ignoruj błąd pamięci
  }
}
