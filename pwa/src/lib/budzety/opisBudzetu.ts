import { kwota } from '../format/kwota.ts';
import type { WierszBudzetu } from './typy.ts';

/** Podpis pod nazwą kategorii: udział wydatków albo ile zostało / o ile przekroczono. */
export function opisBudzetu(w: WierszBudzetu): string {
  if (w.zostalo === null) return `${Math.round(w.udzial * 100)}%`;
  if (w.przekroczony) return `Przekroczono o ${kwota(-w.zostalo)}`;
  return `Zostało ${kwota(w.zostalo)}${w.dziennie !== null ? ` · ok. ${kwota(w.dziennie)}/dzień` : ''}`;
}
