import { PRESET_MINIMALNY } from './presety.ts';
import type { IdKafelkaSystemowego, KonfiguracjaKokpitu } from './typy.ts';

export const KLUCZ_KOKPITU = 'finanse.kokpit.v6';

export const DEFINICJE_KAFELKOW: [IdKafelkaSystemowego, string, string][] = [
  ['na_dzis', 'Na dziś', 'Ile możesz dziś wydać, żeby dowieźć miesiąc i cel oszczędzania'],
  ['koperty', 'Koperty (limity kategorii)', 'Ile zostało w każdej kategorii z limitem, z paskiem tempa'],
  ['subskrypcje', 'Co płacisz co miesiąc', 'Wykryte płatności cykliczne z sumą miesięczną i roczną'],
  ['majatek', 'Majątek Netto', 'Wycena całego majątku: konta + mieszkanie − kredyty'],
  ['nadwyzka', 'Wolna Nadwyżka (Cash Flow)', 'Czyste środki po opłaceniu kosztów życia i bazy'],
  ['runway', 'Runway & F-You Money', 'Ile miesięcy spokoju masz bez pracy (tarcza finansowa)'],
  ['kredyt', 'Kredyt Hipoteczny & LTV', 'Postęp spłaty mieszkania i status nadpłat'],
  ['podatki', 'Bufor Podatkowy B2B', 'Czyste pieniądze po odcięciu VAT, PIT i ZUS'],
  ['czas_wolnosc', 'Freedom Velocity', 'Wycena czasu pracy: ile dni spłaca ratę i koszty'],
  ['rachunki', 'Twoje Rachunki i Konta', 'Salda kont bankowych i oszczędnościowych'],
  ['retencja', 'Wskaźnik Retencji Kapitału', '% dochodu zatrzymany w majątku'],
  ['platnosci', 'Nadchodzące Płatności', 'Rachunki i opłaty w najbliższych dniach'],
  ['transakcje', 'Ostatnie Transakcje', 'Ostatnie operacje z szybkim wejściem do historii'],
];

export const DOMYSLNA_KONFIGURACJA_KOKPITU: KonfiguracjaKokpitu = PRESET_MINIMALNY;
