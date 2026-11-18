import { jestObiekt, liczba, tekst } from '../../../../supabase/functions/_shared/guardy.ts';
import type { Migawka } from '../historia/typy.ts';

export const doMigawki = (w: unknown): Migawka | null => {
  if (!jestObiekt(w)) return null;
  const kontoUid = tekst(w.konto_uid), dzien = tekst(w.dzien), waluta = tekst(w.waluta), saldo = liczba(w.saldo);
  const zrodlo = w.zrodlo === 'odczyt' || w.zrodlo === 'odtworzone' ? w.zrodlo : null;
  return kontoUid && dzien && /^\d{4}-\d{2}-\d{2}$/.test(dzien) && waluta && saldo !== null && zrodlo ? { kontoUid, dzien, saldo, waluta, zrodlo } : null;
};
