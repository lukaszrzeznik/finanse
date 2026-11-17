import { jestObiekt } from '../../../../supabase/functions/_shared/guardy.ts';
import { DOMYSLNY_PROFIL_B2B } from './stale.ts';
import type { FormaOpodatkowania, ProfilB2B } from './typy.ts';

const FORMY: FormaOpodatkowania[] = ['ryczalt_12', 'ryczalt_8_5', 'liniowy_19', 'skala'];
const liczba = (x: unknown, domyslna: number) => (typeof x === 'number' && Number.isFinite(x) && x > 0 ? x : domyslna);

/** Profil B2B z nieznanych danych: każde pole osobno wraca do domyślnego, gdy jest błędne. */
export function parsujProfilB2B(x: unknown): ProfilB2B {
  if (!jestObiekt(x)) return DOMYSLNY_PROFIL_B2B;
  const p = x;
  const d = DOMYSLNY_PROFIL_B2B;
  return {
    formaOpodatkowania: FORMY.find((f) => f === p.formaOpodatkowania) ?? d.formaOpodatkowania,
    stawkaVat: liczba(p.stawkaVat, d.stawkaVat), miesiecznyZus: liczba(p.miesiecznyZus, d.miesiecznyZus),
    stawkaDniowka: liczba(p.stawkaDniowka, d.stawkaDniowka), celRunwayMiesiace: liczba(p.celRunwayMiesiace, d.celRunwayMiesiace),
  };
}
