import { KROK_WPLYWU, MNOZNIKI_WPLYWU } from './stale.ts';

/** Szybkie kwoty wpływu wokół proponowanej (z danych), zaokrąglone do kroku; bez propozycji brak przycisków. */
export function wplywyPrzyciskow(proponowany: number): number[] {
  if (!(proponowany > 0)) return [];
  return [...new Set(MNOZNIKI_WPLYWU.map((m) => Math.max(KROK_WPLYWU, Math.round((proponowany * m) / KROK_WPLYWU) * KROK_WPLYWU)))];
}
