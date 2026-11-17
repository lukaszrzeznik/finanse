import { MIN_SERIA_TRENDU } from './stale.ts';
import { odmianaOkresu } from './odmianaOkresu.ts';
import type { Granulacja, Komunikat, PunktSerii } from './typy.ts';

/** Ile ostatnich zmian z rzędu idzie w jedną stronę (1 = rośnie, -1 = spada); 0 gdy zmiany nie układają się w trend. */
function seria(wartosci: number[], kierunek: 1 | -1): number {
  let n = 0;
  for (let i = wartosci.length - 1; i > 0; i--) {
    const a = wartosci[i], b = wartosci[i - 1];
    if (a === undefined || b === undefined || (a - b) * kierunek <= 0) break;
    n++;
  }
  return n;
}

/** Kierunek na podstawie pełnych okresów (trwający pomijamy, bo jest niepełny): wydatki lub bilans rosną albo spadają kilka okresów z rzędu. */
export function kierunekSerii(punkty: PunktSerii[], gran: Granulacja): Komunikat {
  const pelne = punkty.filter((p) => !p.niepelny && (p.wplywy > 0 || p.wydatki > 0));
  if (pelne.length < MIN_SERIA_TRENDU + 1) return { tekst: 'Za mało historii, żeby ocenić kierunek.', ton: 'neutralny' };
  const wydatki = pelne.map((p) => p.wydatki);
  const bilans = pelne.map((p) => p.bilans);
  const dluzej = (n: number) => `${odmianaOkresu(n, gran)} z rzędu`;
  const wzrostWydatkow = seria(wydatki, 1), spadekBilansu = seria(bilans, -1);
  if (wzrostWydatkow >= MIN_SERIA_TRENDU) return { tekst: `Wydatki rosną ${dluzej(wzrostWydatkow)}.`, ton: 'zly' };
  if (spadekBilansu >= MIN_SERIA_TRENDU) return { tekst: `Bilans spada ${dluzej(spadekBilansu)}.`, ton: 'zly' };
  const wzrostBilansu = seria(bilans, 1), spadekWydatkow = seria(wydatki, -1);
  if (wzrostBilansu >= MIN_SERIA_TRENDU) return { tekst: `Bilans rośnie ${dluzej(wzrostBilansu)}.`, ton: 'dobry' };
  if (spadekWydatkow >= MIN_SERIA_TRENDU) return { tekst: `Wydatki maleją ${dluzej(spadekWydatkow)}.`, ton: 'dobry' };
  return { tekst: 'Bez wyraźnego trendu: wydatki i bilans wahają się wokół normy.', ton: 'neutralny' };
}
