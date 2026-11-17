import { parsujUklad, BLOKI_START, type BlokStart } from './uklad.ts';
import { parsujPreferencjeAI } from '../inteligencja/parsujPreferencjeAI.ts';
import { parsujProfil } from '../kapital/parsujProfil.ts';
import { jestObiekt } from '../../../../supabase/functions/_shared/guardy.ts';
import { parsujKategorie } from '../kategorie/parsujKategorie.ts';
import { parsujReguly } from '../kategorie/parsujReguly.ts';
import { czyHex } from './czyHex.ts';
import { ogranicz } from './ogranicz.ts';
import { MAX_CEL_OSZCZEDZANIA } from '../naDzis/stale.ts';
import { DOMYSLNE, GESTOSCI, HORYZONTY, MAX_MNOZNIK, SEKCJE } from './stale.ts';
import type { Ustawienia } from './typy.ts';

/** Czyta nieznany JSON: każde pole jest sprawdzane i w razie błędu wraca do domyślnego (stare/uszkodzone dane nie psują aplikacji). */
export function parsujUstawienia(surowe: unknown): Ustawienia {
  if (!jestObiekt(surowe)) return DOMYSLNE;
  const sekcje = jestObiekt(surowe.sekcje) ? surowe.sekcje : {};
  return {
    wersja: 1,
    ukladStart: parsujUklad(surowe.ukladStart),
    ukryteBloki: Array.isArray(surowe.ukryteBloki) ? surowe.ukryteBloki.filter((id):id is BlokStart=>BLOKI_START.some(b=>b[0]===id)) : [],
    inteligencja: parsujPreferencjeAI(surowe.inteligencja),
    kapital: parsujProfil(surowe.kapital),
    motyw: surowe.motyw === 'jasny' || surowe.motyw === 'ciemny' ? surowe.motyw : 'systemowy',
    kategoriePozycji: jestObiekt(surowe.kategoriePozycji) ? Object.fromEntries(Object.entries(surowe.kategoriePozycji).filter((w): w is [string, string] => typeof w[1] === 'string' && w[1].length > 0 && w[1].length <= 120)) : {},
    akcent: czyHex(surowe.akcent) ? surowe.akcent : null,
    aura: ogranicz(surowe.aura, MAX_MNOZNIK, DOMYSLNE.aura),
    szklo: ogranicz(surowe.szklo, MAX_MNOZNIK, DOMYSLNE.szklo),
    gestosc: GESTOSCI.find(([g]) => g === surowe.gestosc)?.[0] ?? DOMYSLNE.gestosc,
    sekcje: Object.fromEntries(SEKCJE.map(([id]) => [id, typeof sekcje[id] === 'boolean' ? sekcje[id] : true])) as Ustawienia['sekcje'],
    horyzontNadchodzacych: HORYZONTY.find((h) => h === surowe.horyzontNadchodzacych) ?? DOMYSLNE.horyzontNadchodzacych,
    kategorie: parsujKategorie(surowe.kategorie),
    reguly: parsujReguly(surowe.reguly),
    gotowka: surowe.gotowka === true,
    celOszczedzania: ogranicz(surowe.celOszczedzania, MAX_CEL_OSZCZEDZANIA, DOMYSLNE.celOszczedzania),
  };
}
