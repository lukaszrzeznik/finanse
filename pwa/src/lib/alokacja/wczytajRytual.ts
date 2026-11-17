import { KLUCZ_RYTUALU } from './stale.ts';
import type { ZapisanyRytual } from './typy.ts';

export function wczytajRytual(): ZapisanyRytual | null {
  try {
    const raw = localStorage.getItem(KLUCZ_RYTUALU);
    if (!raw) return null;
    return JSON.parse(raw) as ZapisanyRytual;
  } catch {
    return null;
  }
}
