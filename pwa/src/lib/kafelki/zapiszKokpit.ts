import { KLUCZ_KOKPITU } from './stale.ts';
import type { KonfiguracjaKokpitu } from './typy.ts';

export function zapiszKokpit(k: KonfiguracjaKokpitu): void {
  try {
    localStorage.setItem(KLUCZ_KOKPITU, JSON.stringify(k));
  } catch {
    // ignoruj błąd zapisu
  }
}
