import { KLUCZ_USTAWIEN } from './stale.ts';
import type { Ustawienia } from './typy.ts';

export function zapiszUstawienia(u: Ustawienia, zakres = 'gosc'): void {
  try { localStorage.setItem(`${KLUCZ_USTAWIEN}:${zakres}`, JSON.stringify(u)); } catch { /* brak storage: ustawienia działają do odświeżenia */ }
}
