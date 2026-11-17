import { jestObiekt } from '../../../../supabase/functions/_shared/guardy.ts';
import { ogranicz } from '../ustawienia/ogranicz.ts';
import { DOMYSLNY_PODZIAL_RYTUALU } from './stale.ts';

/** Podział rytuału w procentach; suma nadpłaty i inwestycji nie może przekroczyć 100 (wtedy wraca domyślny). */
export function parsujPodzialRytualu(x: unknown): { nadplata: number; inwestycje: number } {
  if (!jestObiekt(x)) return DOMYSLNY_PODZIAL_RYTUALU;
  const nadplata = Math.round(ogranicz(x.nadplata, 100, DOMYSLNY_PODZIAL_RYTUALU.nadplata));
  const inwestycje = Math.round(ogranicz(x.inwestycje, 100, DOMYSLNY_PODZIAL_RYTUALU.inwestycje));
  return nadplata + inwestycje <= 100 ? { nadplata, inwestycje } : DOMYSLNY_PODZIAL_RYTUALU;
}
