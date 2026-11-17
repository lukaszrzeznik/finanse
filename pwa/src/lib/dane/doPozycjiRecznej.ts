import { jestObiekt, liczba, tekst } from '../../../../supabase/functions/_shared/guardy.ts';
import { KONTO_GOTOWKI_UID } from '../gotowka/stale.ts';
import type { Transakcja } from './typy.ts';

export const doPozycjiRecznej = (w: unknown): Transakcja | null => {
  if (!jestObiekt(w)) return null;
  const id = tekst(w.id), data = tekst(w.data), kwota = liczba(w.kwota);
  if (!id || !data || kwota === null) return null;
  return { id, kontoUid: KONTO_GOTOWKI_UID, data, kwota, kontrahent: tekst(w.kontrahent) ?? '', opis: tekst(w.opis) ?? '', status: 'RĘCZNA' };
};
