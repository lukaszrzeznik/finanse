import type { ZapisanyRytual } from './typy.ts';

/** Ostatnio zatwierdzony rytuał wypłaty; null przy braku albo błędnym zapisie. */
export function parsujRytual(x: unknown): ZapisanyRytual | null {
  if (!x || typeof x !== 'object') return null;
  const p = x as Record<string, unknown>;
  const liczby = [p.wplyw, p.nadplataKredytu, p.inwestycjePoduszka, p.portfelWolny];
  if (typeof p.dataZatwierdzenia !== 'string' || typeof p.miesiac !== 'string' || !liczby.every((n) => typeof n === 'number' && Number.isFinite(n))) return null;
  return { dataZatwierdzenia: p.dataZatwierdzenia, miesiac: p.miesiac, wplyw: p.wplyw as number, nadplataKredytu: p.nadplataKredytu as number, inwestycjePoduszka: p.inwestycjePoduszka as number, portfelWolny: p.portfelWolny as number };
}
