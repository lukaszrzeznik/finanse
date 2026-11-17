import { czyHex } from './czyHex.ts';
import { kanalLiniowy } from './kanalLiniowy.ts';

/** Czarny lub biały tekst na akcencie, zależnie od jego jasności (luminancja WCAG). */
export function kolorNaAkcencie(hex: string): string {
  if (!czyHex(hex)) return '#0A0C10';
  const luminancja = 0.2126 * kanalLiniowy(hex, 1) + 0.7152 * kanalLiniowy(hex, 3) + 0.0722 * kanalLiniowy(hex, 5);
  return luminancja > 0.4 ? '#0A0C10' : '#FFFFFF';
}
