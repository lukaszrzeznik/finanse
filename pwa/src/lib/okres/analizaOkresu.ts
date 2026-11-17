import type { Konto, Transakcja } from '../dane/typy.ts';
import type { DefinicjaKategorii, Regula } from '../kategorie/typy.ts';
import { etykietaOkresu } from './etykietaOkresu.ts';
import { kierunekSerii } from './kierunekSerii.ts';
import { rozjazdyOkresu } from './rozjazdyOkresu.ts';
import { ruchyKategorii } from './ruchyKategorii.ts';
import { serieOkresow } from './serieOkresow.ts';
import { sredniaWydatkow } from './sredniaWydatkow.ts';
import { DLUGOSC_SERII } from './stale.ts';
import { sumyOkresu } from './sumyOkresu.ts';
import type { AnalizaOkresu, Okres } from './typy.ts';
import { zestawienieOkresu } from './zestawienieOkresu.ts';

type Wejscie = {
  transakcje: Transakcja[];
  konta: Konto[];
  kategorie: DefinicjaKategorii[];
  reguly: Regula[];
  okres: Okres;
  dzisIso: string;
  progRozjazdu: number;
};

/** Cała analiza wybranego okresu: zestawienie z porównaniami, seria i kierunek, rozjazdy oraz największe ruchy kategorii. */
export function analizaOkresu({ transakcje, konta, kategorie, reguly, okres, dzisIso, progRozjazdu }: Wejscie): AnalizaOkresu {
  const zestawienie = zestawienieOkresu(transakcje, konta, okres, dzisIso);
  const seria = serieOkresow(transakcje, konta, okres, DLUGOSC_SERII[okres.gran], dzisIso);
  return {
    okres,
    etykieta: etykietaOkresu(okres),
    zestawienie,
    seria,
    kierunek: kierunekSerii(seria, okres.gran),
    rozjazdy: rozjazdyOkresu({ gran: okres.gran, teraz: sumyOkresu(transakcje, konta, okres), srednia: sredniaWydatkow(transakcje, konta, okres, dzisIso), prog: progRozjazdu }),
    // Bez danych z poprzedniego okresu każda kategoria wyglądałaby na "nową", więc ruchów nie pokazujemy.
    ruchy: zestawienie.maPoprzedni ? ruchyKategorii(transakcje, konta, okres, dzisIso, kategorie, reguly) : [],
  };
}
