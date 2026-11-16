import { jestObiekt, liczba, tekst } from '../../../../supabase/functions/_shared/guardy.ts';
import type { Budzet } from '../budzety/typy.ts';

export const doBudzetu = (w: unknown): Budzet | null => {
  if (!jestObiekt(w)) return null;
  const limit = liczba(w.limit_miesieczny);
  const kategoria = tekst(w.kategoria);
  return kategoria && kategoria.length <= 60 && limit !== null && limit > 0 ? { kategoria, limit } : null;
};
