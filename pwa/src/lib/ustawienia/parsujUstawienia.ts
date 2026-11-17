import { parsujRytual } from '../alokacja/parsujRytual.ts';
import { parsujProfilB2B } from '../executive/parsujProfilB2B.ts';
import { parsujKokpit } from '../kafelki/parsujKokpit.ts';
import { parsujKredyt } from '../kredyt/parsujKredyt.ts';
import { parsujPreferencjeAI } from '../inteligencja/parsujPreferencjeAI.ts';
import { parsujProfil } from '../kapital/parsujProfil.ts';
import { jestObiekt } from '../../../../supabase/functions/_shared/guardy.ts';
import { parsujKategorie } from '../kategorie/parsujKategorie.ts';
import { parsujGrupy } from '../kategorie/parsujGrupy.ts';
import { parsujReguly } from '../kategorie/parsujReguly.ts';
import { czyHex } from './czyHex.ts';
import { ogranicz } from './ogranicz.ts';
import { parsujPodzialRytualu } from '../alokacja/parsujPodzialRytualu.ts';
import { MAX_PROG_ROZJAZDU } from '../okres/stale.ts';
import { MAX_CEL_OSZCZEDZANIA } from '../naDzis/stale.ts';
import { DOMYSLNE, GESTOSCI, HORYZONTY, MAX_MNOZNIK } from './stale.ts';
import type { Ustawienia } from './typy.ts';

/** Czyta nieznany JSON: każde pole jest sprawdzane i w razie błędu wraca do domyślnego (stare/uszkodzone dane nie psują aplikacji). */
export function parsujUstawienia(surowe: unknown): Ustawienia {
  if (!jestObiekt(surowe)) return DOMYSLNE;
  return {
    wersja: 1,
    kokpit: parsujKokpit(surowe.kokpit),
    kredyt: parsujKredyt(surowe.kredyt),
    profilB2B: parsujProfilB2B(surowe.profilB2B),
    rytual: parsujRytual(surowe.rytual),
    inteligencja: parsujPreferencjeAI(surowe.inteligencja),
    kapital: parsujProfil(surowe.kapital),
    motyw: surowe.motyw === 'jasny' || surowe.motyw === 'ciemny' ? surowe.motyw : 'systemowy',
    kategoriePozycji: jestObiekt(surowe.kategoriePozycji) ? Object.fromEntries(Object.entries(surowe.kategoriePozycji).filter((w): w is [string, string] => typeof w[1] === 'string' && w[1].length > 0 && w[1].length <= 120)) : {},
    akcent: czyHex(surowe.akcent) ? surowe.akcent : null,
    aura: ogranicz(surowe.aura, MAX_MNOZNIK, DOMYSLNE.aura),
    szklo: ogranicz(surowe.szklo, MAX_MNOZNIK, DOMYSLNE.szklo),
    gestosc: GESTOSCI.find(([g]) => g === surowe.gestosc)?.[0] ?? DOMYSLNE.gestosc,
    horyzontNadchodzacych: HORYZONTY.find((h) => h === surowe.horyzontNadchodzacych) ?? DOMYSLNE.horyzontNadchodzacych,
    kategorie: parsujKategorie(surowe.kategorie),
    grupy: parsujGrupy(surowe.grupy),
    reguly: parsujReguly(surowe.reguly),
    gotowka: typeof surowe.gotowka === 'boolean' ? surowe.gotowka : DOMYSLNE.gotowka,
    progRozjazdu: ogranicz(surowe.progRozjazdu, MAX_PROG_ROZJAZDU, DOMYSLNE.progRozjazdu),
    celRetencji: ogranicz(surowe.celRetencji, 1, DOMYSLNE.celRetencji),
    podzialRytualu: parsujPodzialRytualu(surowe.podzialRytualu),
    celOszczedzania: ogranicz(surowe.celOszczedzania, MAX_CEL_OSZCZEDZANIA, DOMYSLNE.celOszczedzania),
  };
}
