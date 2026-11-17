import type { Transakcja } from '../dane/typy.ts';
import { normalizuj } from './normalizuj.ts';
import type { Regula } from './typy.ts';

/** Ile wydatków (we wszystkich miesiącach) obejmuje reguła: reguła działa wstecz, bo kategorię liczymy przy odczycie. */
export function liczTransakcjeReguly(transakcje: Transakcja[], regula: Regula): number {
  return transakcje.filter((t) => t.kwota < 0 && normalizuj(t.kontrahent) === regula.kontrahent).length;
}
