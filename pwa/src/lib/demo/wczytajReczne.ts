import { jestObiekt, liczba, tekst } from '../../../../supabase/functions/_shared/guardy.ts';
import type { Transakcja } from '../dane/typy.ts';
import { KONTO_GOTOWKI_UID } from '../gotowka/stale.ts';
import { KLUCZ_DEMO_RECZNE } from './stale.ts';

/** Ręczne pozycje trybu demo z localStorage (przetrwają odświeżenie; brak storage = pusta lista). */
export function wczytajReczne(): Transakcja[] {
  try {
    const surowe: unknown = JSON.parse(localStorage.getItem(KLUCZ_DEMO_RECZNE) ?? '[]');
    return (Array.isArray(surowe) ? surowe : []).flatMap((w): Transakcja[] => {
      if (!jestObiekt(w)) return [];
      const id = tekst(w.id), data = tekst(w.data), kwota = liczba(w.kwota);
      return id && data && kwota !== null ? [{ id, kontoUid: KONTO_GOTOWKI_UID, data, kwota, kontrahent: tekst(w.kontrahent) ?? '', opis: tekst(w.opis) ?? '', status: 'RĘCZNA' }] : [];
    });
  } catch {
    return [];
  }
}
