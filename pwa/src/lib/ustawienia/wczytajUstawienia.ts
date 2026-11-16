import { parsujUstawienia } from './parsujUstawienia.ts';
import { KLUCZ_USTAWIEN } from './stale.ts';
import type { Ustawienia } from './typy.ts';

export function wczytajUstawienia(zakres = 'gosc'): Ustawienia {
  try { return parsujUstawienia(JSON.parse((localStorage.getItem(`${KLUCZ_USTAWIEN}:${zakres}`) ?? (zakres==='demo'?localStorage.getItem(KLUCZ_USTAWIEN):null)) ?? 'null')); } catch { return parsujUstawienia(null); }
}
