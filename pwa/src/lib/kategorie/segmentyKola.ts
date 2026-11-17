/** Wycinki koła rysowane obramowaniem okręgu: długość kreski i przesunięcie dla każdego udziału (suma udziałów = 1). */
export function segmentyKola(udzialy: number[], obwod: number, przerwa = 0): { dlugosc: number; przesuniecie: number }[] {
  let zuzyte = 0;
  return udzialy.map((u) => {
    const dlugosc = Math.max(0, u * obwod - (udzialy.length > 1 ? przerwa : 0));
    const wynik = { dlugosc, przesuniecie: zuzyte * obwod };
    zuzyte += u;
    return wynik;
  });
}
