import { czyHex } from './czyHex.ts';

/** Czarny lub biały tekst na akcencie, zależnie od jego jasności (luminancja WCAG). */
export function kolorNaAkcencie(hex: string): string {
  if (!czyHex(hex)) return '#0A0C10';
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.4 ? '#0A0C10' : '#FFFFFF';
}
