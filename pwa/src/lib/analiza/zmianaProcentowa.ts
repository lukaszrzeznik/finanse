/** Zmiana (biezaca - odniesienie) / |odniesienie| w %, do 0,1 pkt. Brak odniesienia lub zero daje null (nie ma od czego liczyć). */
export function zmianaProcentowa(biezaca: number, odniesienie: number): number | null {
  if (!Number.isFinite(biezaca) || !Number.isFinite(odniesienie) || odniesienie === 0) return null;
  return Math.round(((biezaca - odniesienie) / Math.abs(odniesienie)) * 1000) / 10;
}
