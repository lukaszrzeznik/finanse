import type { Transakcja } from '../dane/typy.ts';
import { KLUCZ_DEMO_RECZNE } from './stale.ts';

export function zapiszReczne(lista: Transakcja[]): void {
  try { localStorage.setItem(KLUCZ_DEMO_RECZNE, JSON.stringify(lista)); } catch { /* brak storage: pozycje żyją tylko w pamięci */ }
}
