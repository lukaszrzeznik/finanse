import { DOMYSLNY_KREDYT, KLUCZ_KREDYTU, PUSTY_KREDYT } from './stale.ts';
import type { ParametryKredytu } from './typy.ts';

/** Zapisany kredyt; bez zapisu: przykładowy w trybie demo, pusty (bez zmyślonych liczb) w trybie rzeczywistym. */
export function wczytajKredyt(demo: boolean): ParametryKredytu {
  const domyslny = demo ? DOMYSLNY_KREDYT : PUSTY_KREDYT;
  try {
    const raw = localStorage.getItem(KLUCZ_KREDYTU);
    if (!raw) return domyslny;
    const p = JSON.parse(raw) as Partial<ParametryKredytu>;
    if (typeof p.pozostalyKapital !== 'number' || p.pozostalyKapital <= 0) return domyslny;
    return {
      kwotaPoczatkowa: typeof p.kwotaPoczatkowa === 'number' && p.kwotaPoczatkowa > 0 ? p.kwotaPoczatkowa : domyslny.kwotaPoczatkowa,
      pozostalyKapital: p.pozostalyKapital,
      oprocentowanieRoczne: typeof p.oprocentowanieRoczne === 'number' && p.oprocentowanieRoczne > 0 ? p.oprocentowanieRoczne : domyslny.oprocentowanieRoczne,
      pozostaloMiesiecy: typeof p.pozostaloMiesiecy === 'number' && p.pozostaloMiesiecy > 0 ? p.pozostaloMiesiecy : domyslny.pozostaloMiesiecy,
      rataMiesieczna: typeof p.rataMiesieczna === 'number' && p.rataMiesieczna > 0 ? p.rataMiesieczna : domyslny.rataMiesieczna,
      wartoscNieruchomosci: typeof p.wartoscNieruchomosci === 'number' && p.wartoscNieruchomosci > 0 ? p.wartoscNieruchomosci : domyslny.wartoscNieruchomosci,
      dzienRaty: typeof p.dzienRaty === 'number' && p.dzienRaty >= 1 && p.dzienRaty <= 31 ? p.dzienRaty : domyslny.dzienRaty,
    };
  } catch {
    return domyslny;
  }
}
