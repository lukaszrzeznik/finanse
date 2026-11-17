export type ParametryKredytu = {
  /** Całkowita pierwotna kwota udzielonego kredytu (PLN). */
  kwotaPoczatkowa: number;
  /** Aktualny pozostały kapitał do spłaty (PLN). */
  pozostalyKapital: number;
  /** Oprocentowanie roczne w procentach (np. 7.5 oznacza 7.5%). */
  oprocentowanieRoczne: number;
  /** Pozostała liczba miesięcy do końca harmonogramu. */
  pozostaloMiesiecy: number;
  /** Bieżąca miesięczna rata bazowa (PLN). */
  rataMiesieczna: number;
  /** Szacunkowa wartość rynkowa nieruchomości (PLN). */
  wartoscNieruchomosci: number;
  /** Dzień miesiąca, w którym pobierana jest rata. */
  dzienRaty: number;
};

export type TypNadplaty = 'skrocenie_okresu' | 'obnizenie_raty';

export type OpcjeNadplaty = {
  /** Dodatkowa kwota nadpłacana co miesiąc (PLN). */
  miesiecznie: number;
  /** Jednorazowa nadpłata w bieżącym miesiącu (PLN). */
  jednorazowo: number;
  /** Strategia: skrócenie okresu spłaty lub obniżenie comiesięcznej raty. */
  strategia: TypNadplaty;
};

export type WynikSymulacji = {
  /** Całkowity koszt odsetek bez żadnych nadpłat (PLN). */
  odsetkiBezNadplat: number;
  /** Całkowity koszt odsetek z uwzględnieniem nadpłat (PLN). */
  odsetkiZNadplatami: number;
  /** Czysta oszczędność na odsetkach dla Ciebie (PLN). */
  zaoszczedzoneOdsetki: number;
  /** O ile miesięcy wcześniej skończysz kredyt. */
  zaoszczedzoneMiesiace: number;
  /** Tekst opisujący zaoszczędzony czas, np. "8 lat i 3 mies.". */
  zaoszczedzonyCzasTekst: string;
  /** Nowy okres spłaty w miesiącach. */
  nowyOkresMiesiecy: number;
  /** Nowa rata miesięczna (jeśli strategia to obniżenie raty). */
  nowaRata: number;
  /** Kwota pierwszej raty: część kapitałowa. */
  kapitalPierwszejRaty: number;
  /** Kwota pierwszej raty: część odsetkowa. */
  odsetkiPierwszejRaty: number;
};

export type KamienMilowy = {
  id: string;
  nazwa: string;
  opis: string;
  osiagniety: boolean;
  procentPostepu: number;
  brakujacaKwota: number;
};

export type StanGryKredytu = {
  /** Całkowite odsetki, które bank chciałby zarobić bez Twoich nadpłat (PLN). */
  odsetkiBankuBazowe: number;
  /** Ile czystych odsetek odbierasz bankowi dzięki nadpłatom (PLN). */
  odebraneOdsetki: number;
  /** Procent odebranych odsetek (np. 45%). */
  procentOdebranychOdsetek: number;
  /** Oficjalna data końca kredytu w banku (np. "Kwiecień 2049"). */
  dataBazowaKonca: string;
  /** Twoja przyspieszona data wolności finansowej (np. "Październik 2030"). */
  dataWolnosci: string;
  /** O ile lat i miesięcy szybciej będziesz wolny od długu. */
  zaoszczedzonyCzasTekst: string;
  /** Lista kamieni milowych w drodze do spłaty mieszkania. */
  kamienieMilowe: KamienMilowy[];
};
