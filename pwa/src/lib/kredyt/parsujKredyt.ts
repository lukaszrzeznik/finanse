import { jestObiekt } from '../../../../supabase/functions/_shared/guardy.ts';
import type { ParametryKredytu } from './typy.ts';

const dodatnia = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x) && x > 0;

/** Kredyt z nieznanych danych; null = brak (albo uszkodzony) zapis, wtedy obowiązuje kredyt domyślny dla trybu. */
export function parsujKredyt(x: unknown): ParametryKredytu | null {
  if (!jestObiekt(x)) return null;
  const p = x;
  if (!dodatnia(p.pozostalyKapital) || !dodatnia(p.kwotaPoczatkowa) || !dodatnia(p.oprocentowanieRoczne) || !dodatnia(p.pozostaloMiesiecy) || !dodatnia(p.rataMiesieczna)) return null;
  const dzien = typeof p.dzienRaty === 'number' && p.dzienRaty >= 1 && p.dzienRaty <= 31 ? Math.round(p.dzienRaty) : 1;
  return {
    kwotaPoczatkowa: p.kwotaPoczatkowa, pozostalyKapital: p.pozostalyKapital, oprocentowanieRoczne: p.oprocentowanieRoczne,
    pozostaloMiesiecy: p.pozostaloMiesiecy, rataMiesieczna: p.rataMiesieczna,
    wartoscNieruchomosci: dodatnia(p.wartoscNieruchomosci) ? p.wartoscNieruchomosci : 0, dzienRaty: dzien,
  };
}
