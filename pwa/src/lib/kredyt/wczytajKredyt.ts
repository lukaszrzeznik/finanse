import { DOMYSLNY_KREDYT, KLUCZ_KREDYTU } from './stale.ts';
import type { ParametryKredytu } from './typy.ts';

export function wczytajKredyt(): ParametryKredytu {
  try {
    const raw = localStorage.getItem(KLUCZ_KREDYTU);
    if (!raw) return DOMYSLNY_KREDYT;
    const p = JSON.parse(raw) as Partial<ParametryKredytu>;
    if (typeof p.pozostalyKapital !== 'number' || p.pozostalyKapital <= 0) return DOMYSLNY_KREDYT;
    return {
      kwotaPoczatkowa: typeof p.kwotaPoczatkowa === 'number' && p.kwotaPoczatkowa > 0 ? p.kwotaPoczatkowa : DOMYSLNY_KREDYT.kwotaPoczatkowa,
      pozostalyKapital: p.pozostalyKapital,
      oprocentowanieRoczne: typeof p.oprocentowanieRoczne === 'number' && p.oprocentowanieRoczne > 0 ? p.oprocentowanieRoczne : DOMYSLNY_KREDYT.oprocentowanieRoczne,
      pozostaloMiesiecy: typeof p.pozostaloMiesiecy === 'number' && p.pozostaloMiesiecy > 0 ? p.pozostaloMiesiecy : DOMYSLNY_KREDYT.pozostaloMiesiecy,
      rataMiesieczna: typeof p.rataMiesieczna === 'number' && p.rataMiesieczna > 0 ? p.rataMiesieczna : DOMYSLNY_KREDYT.rataMiesieczna,
      wartoscNieruchomosci: typeof p.wartoscNieruchomosci === 'number' && p.wartoscNieruchomosci > 0 ? p.wartoscNieruchomosci : DOMYSLNY_KREDYT.wartoscNieruchomosci,
      dzienRaty: typeof p.dzienRaty === 'number' && p.dzienRaty >= 1 && p.dzienRaty <= 31 ? p.dzienRaty : DOMYSLNY_KREDYT.dzienRaty,
    };
  } catch {
    return DOMYSLNY_KREDYT;
  }
}
