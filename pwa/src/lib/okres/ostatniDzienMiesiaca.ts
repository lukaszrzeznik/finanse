/** Ostatni dzień miesiąca jako RRRR-MM-DD dla roku i miesiąca (1..12). */
export function ostatniDzienMiesiaca(rok: number, miesiac: number): string {
  return new Date(Date.UTC(rok, miesiac, 0)).toISOString().slice(0, 10);
}
