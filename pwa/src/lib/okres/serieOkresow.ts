import type { Konto, Transakcja } from '../dane/typy.ts';
import { czyTrwa } from './poprzedniDoTegoSamegoDnia.ts';
import { etykietaKrotka } from './etykietaOkresu.ts';
import { przesunOkres } from './przesunOkres.ts';
import { sumyOkresu } from './sumyOkresu.ts';
import type { Okres, PunktSerii } from './typy.ts';

/** Ostatnie `ile` okresów kończące się na wskazanym (od najstarszego); trwający okres jest oznaczony jako niepełny. */
export function serieOkresow(transakcje: Transakcja[], konta: Konto[], o: Okres, ile: number, dzisIso: string): PunktSerii[] {
  return Array.from({ length: ile }, (_, i) => {
    const okres = przesunOkres(o, i - (ile - 1));
    const s = sumyOkresu(transakcje, konta, okres);
    return { okres, etykieta: etykietaKrotka(okres), wplywy: s.wplywy, wydatki: s.wydatki, bilans: s.bilans, niepelny: czyTrwa(okres, dzisIso) };
  });
}
