import type { Konto, Transakcja } from '../dane/typy.ts';
import { czyWlasny } from './czyWlasny.ts';
import type { AnalizaMiesiecy } from './typy.ts';

/** Bieżący miesiąc porównujemy do tych samych dni poprzedniego; zamknięty do pełnego miesiąca. */
export function analizaMiesiecy(transakcje: Transakcja[], konta: Konto[], miesiac: string, dzis: Date): AnalizaMiesiecy {
  const [rok, numer] = miesiac.split('-').map(Number);
  const biezacy = miesiac === `${dzis.getFullYear()}-${String(dzis.getMonth() + 1).padStart(2, '0')}`;
  const miesiace = Array.from({ length: 6 }, (_, i) => {
    const data = new Date(rok, numer - 6 + i, 1);
    const klucz = `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, '0')}`;
    let wplywy = 0, wydatki = 0;
    for (const t of transakcje) {
      if (!t.data.startsWith(klucz) || czyWlasny(t, konta)) continue;
      if (t.kwota > 0) wplywy += Math.round(t.kwota * 100); else wydatki += Math.round(t.kwota * 100);
    }
    return { miesiac: klucz, wplywy: wplywy / 100, wydatki: wydatki / 100, bilans: (wplywy + wydatki) / 100 };
  });
  const obecny = miesiace[5];
  const poprzedni = { ...miesiace[4] };
  if (biezacy) {
    let wplywy = 0, wydatki = 0;
    for (const t of transakcje) {
      if (!t.data.startsWith(poprzedni.miesiac) || Number(t.data.slice(8, 10)) > dzis.getDate() || czyWlasny(t, konta)) continue;
      if (t.kwota > 0) wplywy += Math.round(t.kwota * 100); else wydatki += Math.round(t.kwota * 100);
    }
    Object.assign(poprzedni, { wplywy: wplywy / 100, wydatki: wydatki / 100, bilans: (wplywy + wydatki) / 100 });
  }
  const roznica = Math.round((Math.abs(obecny.wydatki) - Math.abs(poprzedni.wydatki)) * 100) / 100;
  return { miesiace, biezacy: obecny, poprzedni, niepelny: biezacy,
    zmianaProcent: poprzedni.wydatki === 0 ? null : Math.round(roznica / Math.abs(poprzedni.wydatki) * 10000) / 100,
    stopaOszczedzania: obecny.wplywy > 0 ? Math.round(obecny.bilans / obecny.wplywy * 10000) / 100 : null };
}
