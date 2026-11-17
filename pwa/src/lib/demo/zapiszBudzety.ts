import type { Budzet } from '../budzety/typy.ts';
import { KLUCZ_DEMO_BUDZETY } from './stale.ts';

export function zapiszBudzety(lista: Budzet[]): void {
  try { localStorage.setItem(KLUCZ_DEMO_BUDZETY, JSON.stringify(lista)); } catch { /* brak storage: budżety żyją w pamięci */ }
}
