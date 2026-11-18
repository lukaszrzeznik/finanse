import { czyWlasny } from '../analiza/czyWlasny.ts';
import type { Konto, Transakcja } from '../dane/typy.ts';

/** Suma transakcji dnia w złotych (bez przelewów własnych); null, gdy nie ma czego sumować (same przelewy własne albo obce waluty). */
export function sumaDnia(wiersze: Transakcja[], konta: Konto[]): number | null {
  const wPln = wiersze.filter((t) => !czyWlasny(t, konta) && (konta.find((k) => k.uid === t.kontoUid)?.waluta ?? 'PLN') === 'PLN');
  if (wPln.length === 0) return null;
  return wPln.reduce((s, t) => s + Math.round(t.kwota * 100), 0) / 100;
}
