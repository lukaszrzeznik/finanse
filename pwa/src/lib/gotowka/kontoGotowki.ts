import type { Konto, Transakcja } from '../dane/typy.ts';
import { KONTO_GOTOWKI_UID, NAZWA_GOTOWKI } from './stale.ts';

/** Wirtualne konto Gotówka: saldo to suma ręcznych pozycji (w groszach, bez błędów zmiennoprzecinkowych). */
export function kontoGotowki(pozycje: Transakcja[]): Konto {
  const grosze = pozycje.reduce((s, t) => s + Math.round(t.kwota * 100), 0);
  return { uid: KONTO_GOTOWKI_UID, nazwa: NAZWA_GOTOWKI, ibanKoniec: '', waluta: 'PLN', saldo: grosze / 100, saldoData: null };
}
