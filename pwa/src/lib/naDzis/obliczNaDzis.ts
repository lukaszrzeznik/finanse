import type { Cykliczna } from '../analiza/typy.ts';
import type { Konto, Transakcja } from '../dane/typy.ts';
import { dataIso } from '../analiza/dataIso.ts';
import { sumyMiesiaca } from '../analiza/sumyMiesiaca.ts';
import { tempoMiesiaca } from '../budzety/tempoMiesiaca.ts';
import { PROG_CIASNO } from './stale.ts';
import { sredniWplyw } from './sredniWplyw.ts';
import type { WynikNaDzis } from './typy.ts';
import { wydanoDnia } from './wydanoDnia.ts';

type Wejscie = {
  transakcje: Transakcja[];
  konta: Konto[];
  miesiac: string;
  dzis: Date;
  /** Ułamek przychodu odkładany na oszczędności (0..1). */
  celOszczedzania: number;
  /** Wykryte płatności cykliczne (kwota < 0 = wydatek). */
  cykliczne: Cykliczna[];
};

const zaokragl = (x: number) => Math.round(x * 100) / 100;

/** Ile można dziś wydać: (przychód − oszczędności − stałe przed Tobą − już wydane) rozłożone na pozostałe dni miesiąca. */
export function obliczNaDzis({ transakcje, konta, miesiac, dzis, celOszczedzania, cykliczne }: Wejscie): WynikNaDzis {
  const tempo = tempoMiesiaca(miesiac, dzis);
  const sumy = sumyMiesiaca(transakcje, konta, miesiac);
  const przychod = Math.max(sumy.wplywy, sredniWplyw(transakcje, konta, miesiac));
  const oszczednosci = przychod * celOszczedzania;
  const dzisIso = dataIso(dzis);
  const stalePozostale = cykliczne
    .filter((c) => c.kwota < 0 && c.nastepna.startsWith(miesiac) && c.nastepna >= dzisIso)
    .reduce((s, c) => s + -c.kwota, 0);
  const wydano = -sumy.wydatki;
  const pozostalo = przychod - oszczednosci - stalePozostale - wydano;
  const czyBiezacy = tempo.dniPozostalo > 0 && tempo.udzial > 0;
  const dni = czyBiezacy ? tempo.dniPozostalo : 0;
  const wydanoDzis = czyBiezacy ? wydanoDnia(transakcje, konta, dzisIso) : 0;
  const naDzien = dni > 0 ? Math.max(0, pozostalo + wydanoDzis) / dni : 0;
  const zostaloDzis = naDzien - wydanoDzis;
  const budzet = przychod - oszczednosci;
  const status = !czyBiezacy ? 'zamkniety' : pozostalo < 0 ? 'przekroczone' : pozostalo < budzet * PROG_CIASNO ? 'ciasno' : 'ok';
  return {
    przychod: zaokragl(przychod), oszczednosci: zaokragl(oszczednosci), stalePozostale: zaokragl(stalePozostale),
    wydano: zaokragl(wydano), pozostalo: zaokragl(pozostalo), dni, naDzien: zaokragl(naDzien),
    wydanoDzis: zaokragl(wydanoDzis), zostaloDzis: zaokragl(zostaloDzis), status, bilans: zaokragl(sumy.bilans),
  };
}
