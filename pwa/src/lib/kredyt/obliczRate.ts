/** Oblicza miesięczną ratę annuitetową (równą) dla zadanego kapitału, oprocentowania i liczby miesięcy. */
export function obliczRate(kapital: number, oprocentowanieRoczne: number, liczbaMiesiecy: number): number {
  if (kapital <= 0 || liczbaMiesiecy <= 0) return 0;
  if (oprocentowanieRoczne <= 0) return Math.round((kapital / liczbaMiesiecy) * 100) / 100;

  const r = (oprocentowanieRoczne / 100) / 12;
  const potega = Math.pow(1 + r, liczbaMiesiecy);
  const rata = kapital * (r * potega) / (potega - 1);
  return Math.round(rata * 100) / 100;
}
