import { KLUCZ_USTAWIEN } from './stale.ts';
import type { Ustawienia } from './typy.ts';

export function zapiszUstawienia(u: Ustawienia): void {
  try { localStorage.setItem(KLUCZ_USTAWIEN, JSON.stringify(u)); } catch { /* brak storage: ustawienia działają do odświeżenia */ }
}
