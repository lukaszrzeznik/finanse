import { migrujStareKlucze } from './migrujStareKlucze.ts';
import { parsujUstawienia } from './parsujUstawienia.ts';
import { KLUCZ_USTAWIEN } from './stale.ts';
import type { Ustawienia } from './typy.ts';

/** Wszystko, co użytkownik ustawia, jest w jednym zapisie na zakres (konto albo gość); dawne osobne klucze są wciągane raz. */
export function wczytajUstawienia(zakres = 'gosc'): Ustawienia {
  try {
    const raw = localStorage.getItem(`${KLUCZ_USTAWIEN}:${zakres}`) ?? null;
    const surowe: unknown = JSON.parse(raw ?? 'null');
    return migrujStareKlucze(parsujUstawienia(surowe), surowe);
  } catch {
    return parsujUstawienia(null);
  }
}
