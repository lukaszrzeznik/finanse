import type { Cykliczna } from './typy.ts';

/** Ile kosztują płatności cykliczne: miesięcznie i w skali roku (tylko wydatki). */
export function sumaCyklicznych(cykliczne: Cykliczna[]): { miesiecznie: number; rocznie: number } {
  const grosze = cykliczne.reduce((s, c) => (c.kwota < 0 ? s + Math.round(-c.kwota * 100) : s), 0);
  return { miesiecznie: grosze / 100, rocznie: (grosze * 12) / 100 };
}
