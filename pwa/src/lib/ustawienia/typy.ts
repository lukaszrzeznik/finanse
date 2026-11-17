import type { ZapisanyRytual } from '../alokacja/typy.ts';
import type { ProfilB2B } from '../executive/typy.ts';
import type { KonfiguracjaKokpitu } from '../kafelki/typy.ts';
import type { ParametryKredytu } from '../kredyt/typy.ts';
import type { PreferencjeAI } from '../inteligencja/typy.ts';
import type { ProfilKapitalu } from '../kapital/typy.ts';
import type { DefinicjaKategorii, Regula, DefinicjaGrupy } from '../kategorie/typy.ts';

export type Gestosc = 'zwarta' | 'standard' | 'luzna';

/** Wszystko, co użytkownik może dostosować. Nowe opcje dodawaj tutaj i w domyslne.ts, z rozsądną wartością domyślną. */
export type Ustawienia = {
  wersja: 1;
  /** Układ ekranu Start (kolejność, ukryte i własne kafelki). */
  kokpit: KonfiguracjaKokpitu;
  /** Kredyt użytkownika; null = brak (aplikacja nie zaszywa parametrów kredytu). */
  kredyt: ParametryKredytu | null;
  profilB2B: ProfilB2B;
  /** Ostatnio zatwierdzony rytuał wypłaty. */
  rytual: ZapisanyRytual | null;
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
  /** Ile dni do przodu pokazywać nadchodzące płatności. */
  horyzontNadchodzacych: number;
  /** Własne kategorie (kolejność = priorytet dopasowania) i reguły nauczone z poprawek. */
  kategorie: DefinicjaKategorii[];
  /** Grupy główne kategorii (podkategorie należą do jednej grupy). */
  grupy: DefinicjaGrupy[];
  reguly: Regula[];
  /** Ręczne wpisy gotówkowe (konto Gotówka i przycisk wpisu). Domyślnie włączone, żeby Gotówka była widoczna obok kont. */
  gotowka: boolean;
  /** Ułamek przychodu odkładany co miesiąc; reszta daje dzienny limit w kafelku "Na dziś". */
  celOszczedzania: number;
  /** Docelowy odsetek przychodu zasilającego majątek (0..1), pokazywany na kafelku Retencja. */
  celRetencji: number;
  /** Próg rozjazdu w analizie (ułamek): odchylenie wydatków od Twojej średniej powyżej tego jest sygnalizowane. */
  progRozjazdu: number;
  /** Ostatnio użyty podział rytuału wypłaty (procent nadwyżki: nadpłata kredytu i inwestycje; reszta to portfel wolny). */
  podzialRytualu: { nadplata: number; inwestycje: number };
};
