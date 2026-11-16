/** Oblicza wskaźnik LTV (Loan-to-Value) oraz kapitał własny zgromadzony w nieruchomości (Equity). */
export function obliczLtv(pozostalyKapital: number, wartoscNieruchomosci: number): {
  ltv: number;
  kapitalWlasny: number;
  udzialWlasnyProcent: number;
} {
  if (wartoscNieruchomosci <= 0) {
    return { ltv: 0, kapitalWlasny: 0, udzialWlasnyProcent: 0 };
  }

  const ltv = Math.max(0, Math.min(100, Math.round((pozostalyKapital / wartoscNieruchomosci) * 100)));
  const kapitalWlasny = Math.max(0, wartoscNieruchomosci - pozostalyKapital);
  const udzialWlasnyProcent = 100 - ltv;

  return { ltv, kapitalWlasny, udzialWlasnyProcent };
}
