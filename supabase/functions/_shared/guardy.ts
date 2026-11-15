// Bezpieczne czytanie nieznanego JSON-a (zamiast `any`).
export type Obiekt = Record<string, unknown>;

export const jestObiekt = (x: unknown): x is Obiekt => typeof x === 'object' && x !== null && !Array.isArray(x);
export const tekst = (x: unknown): string | null => (typeof x === 'string' && x !== '' ? x : null);
export const lista = (x: unknown): unknown[] => (Array.isArray(x) ? x : []);

export function liczba(x: unknown): number | null {
  const n = typeof x === 'number' ? x : typeof x === 'string' && x.trim() !== '' ? Number(x) : Number.NaN;
  return Number.isFinite(n) ? n : null;
}

export const wObiekcie = (x: unknown, klucz: string): unknown => (jestObiekt(x) ? x[klucz] : undefined);
