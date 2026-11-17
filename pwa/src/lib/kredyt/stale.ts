import type { OpcjeNadplaty, ParametryKredytu } from './typy.ts';

export const KLUCZ_KREDYTU = 'finanse.kredyt';

/** Realistyczne parametry domyślne kredytu hipotecznego dla osoby zarabiającej 20k-40k/msc. */
export const DOMYSLNY_KREDYT: ParametryKredytu = {
  kwotaPoczatkowa: 650000,
  pozostalyKapital: 540000,
  oprocentowanieRoczne: 7.4,
  pozostaloMiesiecy: 264, // 22 lata
  rataMiesieczna: 4149, // annuitet dla tych parametrów (540 000 zł, 7,4%, 264 mies.) = 4148,53 zł
  wartoscNieruchomosci: 850000,
  dzienRaty: 15,
};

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
