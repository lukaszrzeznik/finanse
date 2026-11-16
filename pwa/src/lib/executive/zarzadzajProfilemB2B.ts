import { DOMYSLNY_PROFIL_B2B, KLUCZ_PROFILU_B2B } from './stale.ts';
import type { ProfilB2B } from './typy.ts';

export function wczytajProfilB2B(): ProfilB2B {
  try {
    const raw = localStorage.getItem(KLUCZ_PROFILU_B2B);
    if (!raw) return DOMYSLNY_PROFIL_B2B;
    const parsed = JSON.parse(raw) as Partial<ProfilB2B>;
    return {
      formaOpodatkowania: parsed.formaOpodatkowania ?? DOMYSLNY_PROFIL_B2B.formaOpodatkowania,
      stawkaVat: Number(parsed.stawkaVat) || DOMYSLNY_PROFIL_B2B.stawkaVat,
      miesiecznyZus: Number(parsed.miesiecznyZus) || DOMYSLNY_PROFIL_B2B.miesiecznyZus,
      stawkaDniowka: Number(parsed.stawkaDniowka) || DOMYSLNY_PROFIL_B2B.stawkaDniowka,
      celRunwayMiesiace: Number(parsed.celRunwayMiesiace) || DOMYSLNY_PROFIL_B2B.celRunwayMiesiace,
    };
  } catch {
    return DOMYSLNY_PROFIL_B2B;
  }
}

export function zapiszProfilB2B(profil: ProfilB2B): void {
  try {
    localStorage.setItem(KLUCZ_PROFILU_B2B, JSON.stringify(profil));
  } catch {
    // ignoruj błędy pamięci
  }
}
