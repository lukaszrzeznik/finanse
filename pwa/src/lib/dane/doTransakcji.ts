import { jestObiekt, liczba, tekst } from '../../../../supabase/functions/_shared/guardy.ts';
import type { Transakcja } from './typy.ts';

export const doTransakcji = (w: unknown): Transakcja | null => {
  if (!jestObiekt(w)) return null;
  const id = tekst(w.id), kontoUid = tekst(w.konto_uid), data = tekst(w.data), kwota = liczba(w.kwota);
  if (!id || !kontoUid || !data || kwota === null) return null;
  const dataTransakcji = tekst(w.data_transakcji), dataWaluty = tekst(w.data_waluty);
  return { id, kontoUid, data, ...(dataTransakcji ? { dataTransakcji } : {}), ...(dataWaluty ? { dataWaluty } : {}), kwota, kontrahent: tekst(w.kontrahent) ?? '', opis: tekst(w.opis) ?? '', status: tekst(w.status) ?? '' };
};
