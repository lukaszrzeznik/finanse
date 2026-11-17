import type { IdKafelkaSystemowego, KonfiguracjaKokpitu } from './typy.ts';

export const KLUCZ_KOKPITU = 'finanse.kokpit.v3';

export const DEFINICJE_KAFELKOW: [IdKafelkaSystemowego, string, string][] = [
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

export const DOMYSLNA_KONFIGURACJA_KOKPITU: KonfiguracjaKokpitu = {
  kolejnosc: [
    'majatek',
    'nadwyzka',
    'runway',
    'kredyt',
    'rachunki',
    'transakcje',
    'podatki',
    'czas_wolnosc',
    'retencja',
    'platnosci',
  ],
  ukryte: ['podatki', 'czas_wolnosc', 'retencja', 'platnosci'],
  wlasne: [
    {
      id: 'cel-poduszka',
      tytul: 'Poduszka Bezpieczeństwa',
      rodzaj: 'cel',
      wartoscAktualna: 65000,
      wartoscDocelowa: 100000,
      podtytul: 'Docelowo 6 miesięcy kosztów bazy',
    },
  ],
};
