import { PRESET_MINIMALNY } from '../kafelki/presety.ts';
import { DOMYSLNY_PROFIL_B2B } from '../executive/stale.ts';
import { parsujPreferencjeAI } from '../inteligencja/parsujPreferencjeAI.ts';
import { KATEGORIE_DOMYSLNE } from '../kategorie/domyslne.ts';
import { GRUPY_DOMYSLNE } from '../kategorie/grupyDomyslne.ts';
import { DOMYSLNY_CEL_RETENCJI, DOMYSLNY_PODZIAL_RYTUALU } from '../alokacja/stale.ts';
import { DOMYSLNY_PROG_ROZJAZDU } from '../okres/stale.ts';
import { DOMYSLNY_CEL_OSZCZEDZANIA } from '../naDzis/stale.ts';
import type { Gestosc, Ustawienia } from './typy.ts';

export const KLUCZ_USTAWIEN = 'finanse.ustawienia';
export const GESTOSCI: [Gestosc, string][] = [['zwarta', 'Zwarta'], ['standard', 'Standard'], ['luzna', 'Luźna']];
export const MNOZNIK_GESTOSCI: Record<Gestosc, number> = { zwarta: 0.85, standard: 1, luzna: 1.15 };
export const HORYZONTY = [7, 14, 30, 60];
export const DOMYSLNY_AKCENT = '#B6F36A';
export const AKCENTY = ['#B6F36A', '#5EEAD4', '#7DD3FC', '#FBBF24', '#FB7185', '#C4B5FD'];
export const MAX_MNOZNIK = 1.5;

/** Gotowe style wyglądu jednym dotknięciem (akcent, poświata tła, szkło). */
export const STYLE_MOTYWU: [string, Pick<Ustawienia, 'akcent' | 'aura' | 'szklo'>][] = [
  ['Liquid Glass', { akcent: null, aura: 1, szklo: 1 }],
  ['Ocean', { akcent: '#7DD3FC', aura: 0.45, szklo: 0.8 }],
  ['Lawenda', { akcent: '#C4B5FD', aura: 0.7, szklo: 1.2 }],
  ['Minimal', { akcent: null, aura: 0, szklo: 0 }],
];

export const DOMYSLNE: Ustawienia = {
  wersja: 1,
  kokpit: PRESET_MINIMALNY,
  kredyt: null,
  profilB2B: DOMYSLNY_PROFIL_B2B,
  rytual: null,
  inteligencja: parsujPreferencjeAI(null),
  kapital: {celDochodu:50000,rezerwa:0,inwestycjeProcent:0,celeProcent:0,pozycje:[]},
  motyw: 'systemowy',
  kategoriePozycji: {},
  akcent: null,
  aura: 1,
  szklo: 1,
  gestosc: 'standard',
  horyzontNadchodzacych: 14,
  kategorie: KATEGORIE_DOMYSLNE,
  grupy: GRUPY_DOMYSLNE,
  reguly: [],
  gotowka: true,
  celOszczedzania: DOMYSLNY_CEL_OSZCZEDZANIA,
  celRetencji: DOMYSLNY_CEL_RETENCJI,
  progRozjazdu: DOMYSLNY_PROG_ROZJAZDU,
  podzialRytualu: DOMYSLNY_PODZIAL_RYTUALU,
};
