import { PRESET_MINIMALNY } from './presety.ts';
import type { IdKafelkaSystemowego, KonfiguracjaKokpitu } from './typy.ts';

export const KLUCZ_KOKPITU = 'finanse.kokpit.v6';

export const DEFINICJE_KAFELKOW: [IdKafelkaSystemowego, string, string][] = [
  ['na_dzis', 'Na dziś', 'Ile możesz dziś wydać, żeby dowieźć miesiąc i cel oszczędzania'],
  ['koperty', 'Koperty', 'Ile zostało w każdej kategorii z limitem, z paskiem tempa'],
  ['subskrypcje', 'Co płacisz co miesiąc', 'Wykryte płatności cykliczne z sumą miesięczną i roczną'],
  ['majatek', 'Majątek netto', 'Wycena całego majątku: konta + mieszkanie − kredyty'],
  ['nadwyzka', 'Wolna nadwyżka', 'Czyste środki po opłaceniu kosztów życia i bazy'],
  ['runway', 'Poduszka bezpieczeństwa (runway)', 'Ile miesięcy spokoju masz bez pracy (tarcza finansowa)'],
  ['kredyt', 'Kredyt i nieruchomość', 'Postęp spłaty mieszkania i status nadpłat'],
  ['podatki', 'Szacunek podatkowy B2B', 'Czyste pieniądze po odcięciu VAT, PIT i ZUS'],
  ['czas_wolnosc', 'Wartość czasu pracy', 'Wycena czasu pracy: ile dni spłaca ratę i koszty'],
  ['rachunki', 'Rachunki i płynność', 'Salda kont bankowych i oszczędnościowych'],
  ['retencja', 'Retencja kapitału', '% dochodu zatrzymany w majątku'],
  ['platnosci', 'Nadchodzące płatności', 'Rachunki i opłaty w najbliższych dniach'],
  ['transakcje', 'Ostatnie operacje', 'Ostatnie operacje z szybkim wejściem do historii'],
];

export const DOMYSLNA_KONFIGURACJA_KOKPITU: KonfiguracjaKokpitu = PRESET_MINIMALNY;
