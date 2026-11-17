import type { OpcjeNadplaty, ParametryKredytu } from './typy.ts';

export const KLUCZ_KREDYTU = 'finanse.kredyt';

/** Brak kredytu: w trybie rzeczywistym nie pokazujemy żadnych zmyślonych liczb, dopóki użytkownik sam ich nie wpisze. */
export const PUSTY_KREDYT: ParametryKredytu = {
  kwotaPoczatkowa: 0,
  pozostalyKapital: 0,
  oprocentowanieRoczne: 0,
  pozostaloMiesiecy: 0,
  rataMiesieczna: 0,
  wartoscNieruchomosci: 0,
  dzienRaty: 1,
};

export const DOMYSLNA_NADPLATA: OpcjeNadplaty = {
  miesiecznie: 3000,
  jednorazowo: 0,
  strategia: 'skrocenie_okresu',
};

export const PRESETY_NADPLAT = [1000, 2500, 5000, 10000];
