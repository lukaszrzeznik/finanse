import type { Konto, Transakcja } from '../dane/typy.ts';
import { rozbijMiesiac } from '../miesiac/rozbijMiesiac.ts';
import { kluczMiesiaca } from './kluczMiesiaca.ts';
import { porownajSumy } from './porownajSumy.ts';
import { sumyMiesiaca } from './sumyMiesiaca.ts';
import type { ZmianyOkresow } from './typy.ts';

/** Wybrany miesiąc vs poprzedni (m/m) i vs ten sam miesiąc rok temu (r/r). Bieżący miesiąc porównujemy po te same dni. Brak historii = null. */
export function zmianyOkresow(transakcje: Transakcja[], konta: Konto[], miesiac: string, dzis: Date): ZmianyOkresow {
  const { rok: r, numer: m } = rozbijMiesiac(miesiac);
  const doDnia = miesiac === kluczMiesiaca(dzis) ? dzis.getDate() : 31;
  const teraz = sumyMiesiaca(transakcje, konta, miesiac, doDnia);
  const wzgledem = (klucz: string) => {
    const odniesienie = sumyMiesiaca(transakcje, konta, klucz, doDnia);
    return odniesienie.liczba === 0 ? null : porownajSumy(teraz, odniesienie);
  };
  return { mm: wzgledem(kluczMiesiaca(new Date(r, m - 2, 1))), rr: wzgledem(kluczMiesiaca(new Date(r - 1, m - 1, 1))) };
}
