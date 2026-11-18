import { dodajRegule } from './dodajRegule.ts';
import type { IdKategorii, Regula } from './typy.ts';

/** Dodaje wiele reguł naraz (jedna zmiana ustawień zamiast wielu, które nadpisywałyby się nawzajem). Kolejność par = kolejność dodawania. */
export function dodajReguly(reguly: Regula[], pary: { klucz: string; kategoria: IdKategorii }[]): Regula[] {
  return pary.reduce((acc, p) => dodajRegule(acc, p.klucz, p.kategoria), reguly);
}
