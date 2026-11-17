import { jestObiekt, tekst } from '../../../../supabase/functions/_shared/guardy.ts';
import { MAX_REGUL } from './stale.ts';
import type { Regula } from './typy.ts';

export function parsujReguly(surowe: unknown): Regula[] {
  if (!Array.isArray(surowe)) return [];
  return surowe.flatMap((w): Regula[] => {
    const kontrahent = jestObiekt(w) ? tekst(w.kontrahent) : null, kat = jestObiekt(w) ? tekst(w.kategoria) : null;
    return kontrahent && kat ? [{ kontrahent, kategoria: kat }] : [];
  }).slice(0, MAX_REGUL);
}
