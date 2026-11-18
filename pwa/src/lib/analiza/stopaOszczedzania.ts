/** Stopa oszczędzania w procentach (z dwoma miejscami po przecinku): jaka część wpływów zostaje po wydatkach. Ujemna, gdy wydatki przewyższają wpływy; null bez wpływów (nie dzielimy przez zero). */
export function stopaOszczedzania(wplywy: number, bilans: number): number | null {
  return wplywy > 0 ? Math.round((bilans / wplywy) * 10000) / 100 : null;
}
