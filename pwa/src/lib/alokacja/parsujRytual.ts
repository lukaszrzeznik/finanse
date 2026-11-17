import { jestObiekt } from '../../../../supabase/functions/_shared/guardy.ts';
import type { ZapisanyRytual } from './typy.ts';

const liczba = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x);

/** Ostatnio zatwierdzony rytuał wypłaty; null przy braku albo błędnym zapisie. */
export function parsujRytual(x: unknown): ZapisanyRytual | null {
  if (!jestObiekt(x)) return null;
  const { dataZatwierdzenia, miesiac, wplyw, nadplataKredytu, inwestycjePoduszka, portfelWolny } = x;
  if (typeof dataZatwierdzenia !== 'string' || typeof miesiac !== 'string') return null;
  if (!liczba(wplyw) || !liczba(nadplataKredytu) || !liczba(inwestycjePoduszka) || !liczba(portfelWolny)) return null;
  return { dataZatwierdzenia, miesiac, wplyw, nadplataKredytu, inwestycjePoduszka, portfelWolny };
}
