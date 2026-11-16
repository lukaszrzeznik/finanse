import { KLUCZ_KREDYTU } from './stale.ts';
import type { ParametryKredytu } from './typy.ts';

export function zapiszKredyt(kredyt: ParametryKredytu): void {
  try {
    localStorage.setItem(KLUCZ_KREDYTU, JSON.stringify(kredyt));
  } catch {
    // ignoruj błąd pamięci lokalnej
  }
}
