/** Kanał sRGB (0..255 z pozycji hex) przeliczony na liniowy, do luminancji WCAG. */
export function kanalLiniowy(hex: string, od: number): number {
  const c = parseInt(hex.slice(od, od + 2), 16) / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}
