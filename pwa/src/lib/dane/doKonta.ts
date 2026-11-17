import { jestObiekt, liczba, tekst } from '../../../../supabase/functions/_shared/guardy.ts';
import type { Konto } from './typy.ts';

export const doKonta = (w: unknown): Konto | null => {
  if (!jestObiekt(w)) return null;
  const uid = tekst(w.uid);
  if (!uid) return null;
  return { uid, nazwa: tekst(w.nazwa) ?? 'Konto', ibanKoniec: tekst(w.iban_koniec) ?? '', waluta: tekst(w.waluta) ?? 'PLN', saldo: liczba(w.saldo) ?? 0, saldoData: tekst(w.saldo_data) };
};
