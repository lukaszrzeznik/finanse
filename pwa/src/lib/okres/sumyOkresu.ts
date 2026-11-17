import { sumyZakresu } from '../analiza/sumyZakresu.ts';
import type { Konto, Transakcja } from '../dane/typy.ts';
import type { Okres, SumyOkresu } from './typy.ts';

/** Sumy okresu w postaci wygodnej do zestawień: wydatki dodatnie, stopa oszczędzania zaokrąglona do 0,1 pkt. */
export function sumyOkresu(transakcje: Transakcja[], konta: Konto[], o: Okres): SumyOkresu {
  const s = sumyZakresu(transakcje, konta, o.od, o.do);
  const wydatki = Math.abs(s.wydatki);
  return { wplywy: s.wplywy, wydatki, bilans: s.bilans, stopa: s.wplywy > 0 ? Math.round((s.bilans / s.wplywy) * 1000) / 10 : null, liczba: s.liczba };
}
