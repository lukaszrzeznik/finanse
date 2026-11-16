import { parsujUstawienia } from './parsujUstawienia.ts';
import { KLUCZ_USTAWIEN } from './stale.ts';
import type { Ustawienia } from './typy.ts';

export function wczytajUstawienia(): Ustawienia {
  try { return parsujUstawienia(JSON.parse(localStorage.getItem(KLUCZ_USTAWIEN) ?? 'null')); } catch { return parsujUstawienia(null); }
}
