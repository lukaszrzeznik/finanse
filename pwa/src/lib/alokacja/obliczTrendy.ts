import { nazwaMiesiaca } from '../format/nazwaMiesiaca.ts';
import type { Konto, Transakcja } from '../dane/typy.ts';
import { stopaOszczedzania } from '../analiza/stopaOszczedzania.ts';
import { sumyMiesiaca } from '../analiza/sumyMiesiaca.ts';
import { obliczAlokacje } from './obliczAlokacje.ts';
import type { MiesiecznyTrend } from './typy.ts';

export function obliczTrendy(transakcje: Transakcja[], konta: Konto[], liczbaMiesiecy = 5): MiesiecznyTrend[] {
  const miesiaceSet = new Set<string>();
  for (const t of transakcje) {
    if (t.data && t.data.length >= 7) {
      miesiaceSet.add(t.data.slice(0, 7));
    }
  }

  const posortowane = Array.from(miesiaceSet).sort().slice(-liczbaMiesiecy);

  return posortowane.map((m) => {
    const alokacja = obliczAlokacje(transakcje, konta, m);
    const sumy = sumyMiesiaca(transakcje, konta, m);
    const [rokStr] = m.split('-');
    const pelnaNazwa = nazwaMiesiaca(m);
    const slowo = pelnaNazwa.split(' ')[0] ?? '';
    const etykieta = `${slowo.slice(0, 3)} '${(rokStr ?? '').slice(2)}`;

    return {
      miesiac: m,
      etykieta,
      wplywy: alokacja.wplywy,
      wydatki: alokacja.wydatkiCalkowite,
      nadwyzka: alokacja.wolnaNadwyzka,
      stopaOszczedzania: stopaOszczedzania(sumy.wplywy, sumy.bilans),
    };
  });
}
