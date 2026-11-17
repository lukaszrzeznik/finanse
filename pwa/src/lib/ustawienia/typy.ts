import type { BlokStart } from './uklad.ts';
import type { PreferencjeAI } from '../inteligencja/typy.ts';
import type { ProfilKapitalu } from '../kapital/typy.ts';
import type { DefinicjaKategorii, Regula } from '../kategorie/typy.ts';

export type Gestosc = 'zwarta' | 'standard' | 'luzna';
export type IdSekcji = 'nadchodzace' | 'podsumowanie' | 'kategorie' | 'lista';

/** Wszystko, co użytkownik może dostosować. Nowe opcje dodawaj tutaj i w domyslne.ts, z rozsądną wartością domyślną. */
export type Ustawienia = {
  wersja: 1;
  ukladStart: BlokStart[];
  ukryteBloki: BlokStart[];
  inteligencja: PreferencjeAI;
  kapital: ProfilKapitalu;
  motyw: 'systemowy' | 'jasny' | 'ciemny';
  /** Indywidualne kategorie zapisane na tym urządzeniu. */
  kategoriePozycji: Record<string, string>;
  /** Kolor akcentu (#RRGGBB) albo null = domyślny dla motywu. */
  akcent: string | null;
  /** Mnożnik siły poświat tła (0 = wyłączone). */
  aura: number;
  /** Mnożnik siły szkła (0 = płaskie). */
  szklo: number;
  gestosc: Gestosc;
  sekcje: Record<IdSekcji, boolean>;
  /** Ile dni do przodu pokazywać nadchodzące płatności. */
  horyzontNadchodzacych: number;
  /** Własne kategorie (kolejność = priorytet dopasowania) i reguły nauczone z poprawek. */
  kategorie: DefinicjaKategorii[];
  reguly: Regula[];
  /** Ręczne wpisy gotówkowe (konto Gotówka i przycisk wpisu). Domyślnie wyłączone: bank i tak czyta resztę. */
  gotowka: boolean;
  /** Ułamek przychodu odkładany co miesiąc; reszta daje dzienny limit w kafelku "Na dziś". */
  celOszczedzania: number;
};
