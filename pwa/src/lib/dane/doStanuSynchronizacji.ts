import { jestObiekt, tekst } from '../../../../supabase/functions/_shared/guardy.ts';
import type { StanSynchronizacji } from '../synchronizacja/typy.ts';

const dataIso = (w: unknown): string | null => {
  const t = tekst(w);
  return t !== null && Number.isFinite(Date.parse(t)) ? t : null;
};

/** Wiersz z `stan_synchronizacji()`; cokolwiek innego niż obiekt (np. brak dostępu = pusta lista) to null. */
export const doStanuSynchronizacji = (w: unknown): StanSynchronizacji | null =>
  jestObiekt(w) ? { ostatniOdczyt: dataIso(w.ostatni_odczyt), ostatniWynik: tekst(w.ostatni_wynik), zgodaDo: dataIso(w.zgoda_do) } : null;
