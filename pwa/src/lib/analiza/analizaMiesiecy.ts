import { stopaOszczedzania } from './stopaOszczedzania.ts';
import type { Konto, Transakcja } from '../dane/typy.ts';
import { kluczMiesiaca } from './kluczMiesiaca.ts';
import { przesunMiesiac } from '../miesiac/przesunMiesiac.ts';
import { sumyMiesiaca } from './sumyMiesiaca.ts';
import type { AnalizaMiesiecy, MiesiacAnalizy } from './typy.ts';

const LICZBA_MIESIECY = 6;

/** Bieżący miesiąc porównujemy do tych samych dni poprzedniego; zamknięty do pełnego miesiąca. Sumy zawsze z sumyMiesiaca (jedno źródło). */
export function analizaMiesiecy(transakcje: Transakcja[], konta: Konto[], miesiac: string, dzis: Date): AnalizaMiesiecy {
  const biezacy = miesiac === kluczMiesiaca(dzis);
  const dlaMiesiaca = (klucz: string, doDnia = 31): MiesiacAnalizy => {
    const { wplywy, wydatki, bilans } = sumyMiesiaca(transakcje, konta, klucz, doDnia);
    return { miesiac: klucz, wplywy, wydatki, bilans };
  };
  const miesiace = Array.from({ length: LICZBA_MIESIECY }, (_, i) => dlaMiesiaca(przesunMiesiac(miesiac, i - (LICZBA_MIESIECY - 1))));
  const obecny = miesiace[LICZBA_MIESIECY - 1] ?? dlaMiesiaca(miesiac);
  const pelnyPoprzedni = miesiace[LICZBA_MIESIECY - 2] ?? dlaMiesiaca(przesunMiesiac(miesiac, -1));
  const poprzedni = biezacy ? dlaMiesiaca(pelnyPoprzedni.miesiac, dzis.getDate()) : pelnyPoprzedni;
  const roznica = Math.round((Math.abs(obecny.wydatki) - Math.abs(poprzedni.wydatki)) * 100) / 100;
  return { miesiace, biezacy: obecny, poprzedni, niepelny: biezacy,
    zmianaProcent: poprzedni.wydatki === 0 ? null : Math.round(roznica / Math.abs(poprzedni.wydatki) * 10000) / 100,
    stopaOszczedzania: stopaOszczedzania(obecny.wplywy, obecny.bilans) };
}
