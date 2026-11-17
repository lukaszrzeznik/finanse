import { normalizuj } from './normalizuj.ts';
import { MAX_REGUL } from './stale.ts';
import type { IdKategorii, Regula } from './typy.ts';

/** Dodaje lub zastępuje regułę dla kontrahenta (nowsze na początku, stare najstarsze wypadają przy limicie). Pusty kontrahent = bez zmian. */
export function dodajRegule(reguly: Regula[], kontrahent: string, kategoria: IdKategorii): Regula[] {
  const k = normalizuj(kontrahent);
  if (k === '') return reguly;
  return [{ kontrahent: k, kategoria }, ...reguly.filter((r) => r.kontrahent !== k)].slice(0, MAX_REGUL);
}
