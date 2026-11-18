export const KLUCZ_RYTUALU = 'finanse.rytual.alokacja';

/** Domyślny podział rytuału (procent nadwyżki); reszta trafia do portfela wolnego. Użytkownik zmienia go w rytuale i jest zapamiętywany w ustawieniach. */
export const DOMYSLNY_PODZIAL_RYTUALU = { nadplata: 50, inwestycje: 35 };
/** Mnożniki wokół proponowanego wpływu, z których powstają szybkie przyciski w rytuale. */
export const MNOZNIKI_WPLYWU = [0.8, 0.9, 1, 1.1, 1.2];
/** Do czego zaokrąglamy kwoty szybkich przycisków. */
export const KROK_WPLYWU = 500;

/** Domyślny cel retencji: odsetek przychodu zasilający majątek (ułamek). Użytkownik zmienia go w ustawieniach. */
export const DOMYSLNY_CEL_RETENCJI = 0.5;

/** Górna granica wpisywanego wpływu w rytuale (zabezpieczenie przed absurdalnymi liczbami, które psują obliczenia). */
export const MAX_WPLYW_RYTUALU = 1_000_000_000;
