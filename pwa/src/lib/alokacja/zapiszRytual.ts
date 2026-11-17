import { KLUCZ_RYTUALU } from './stale.ts';
import type { ZapisanyRytual } from './typy.ts';

export function zapiszRytual(r: ZapisanyRytual): void {
  try {
    localStorage.setItem(KLUCZ_RYTUALU, JSON.stringify(r));
  } catch {
    // ignoruj błąd pamięci
  }
}
