import { DNI_ZAKRESU } from './zakresy.ts';
import type { PunktHistorii, ZakresHistorii } from './typy.ts';

/** Punkty z ostatnich N dni (włącznie z dniem granicznym); dla "wszystko" bez zmian. */
export function zakresHistorii(punkty: PunktHistorii[], zakres: ZakresHistorii, dzisIso: string): PunktHistorii[] {
  const dni = DNI_ZAKRESU[zakres];
  if (dni === null) return punkty;
  const [r = 0, m = 1, d = 1] = dzisIso.split('-').map(Number);
  const od = new Date(Date.UTC(r, m - 1, d - dni)).toISOString().slice(0, 10);
  return punkty.filter((p) => p.dzien >= od);
}
