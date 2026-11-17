import { KLUCZ_PROFILU_B2B } from './stale.ts';
import type { ProfilB2B } from './typy.ts';

export function zapiszProfilB2B(profil: ProfilB2B): void {
  try {
    localStorage.setItem(KLUCZ_PROFILU_B2B, JSON.stringify(profil));
  } catch {
    // ignoruj błędy pamięci
  }
}
