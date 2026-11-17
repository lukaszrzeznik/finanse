import type { Granulacja } from './typy.ts';

export const GRANULACJE: [Granulacja, string][] = [['tydzien', 'Tydzień'], ['miesiac', 'Miesiąc'], ['rok', 'Rok']];

/** Ile okresów pokazuje wykres kierunku (z bieżącym, trwającym na końcu). */
export const DLUGOSC_SERII: Record<Granulacja, number> = { tydzien: 8, miesiac: 6, rok: 4 };

/** Ile poprzednich okresów uśrednia porównanie "względem Twojej średniej". */
export const OKRESY_SREDNIEJ = 4;

/** Domyślny próg rozjazdu (ułamek): odchylenie od średniej większe niż to jest sygnalizowane. Zmienia go użytkownik w ustawieniach. */
export const DOMYSLNY_PROG_ROZJAZDU = 0.15;

/** Górna granica progu rozjazdu w ustawieniach. */
export const MAX_PROG_ROZJAZDU = 0.5;

/** Nazwa poprzedniego okresu w nagłówku zestawienia. */
export const NAZWY_POPRZEDNIEGO: Record<Granulacja, string> = { tydzien: 'Poprz. tydzień', miesiac: 'Poprz. miesiąc', rok: 'Poprz. rok' };

/** Skrót zmiany względem poprzedniego okresu: t/t, m/m, r/r. */
export const SKROTY_ZMIANY: Record<Granulacja, string> = { tydzien: 't/t', miesiac: 'm/m', rok: 'r/r' };

/** Ruch kategorii pokazujemy, gdy zmiana to co najmniej taki ułamek wydatków okresu porównawczego (odsiewa drobiazgi). */
export const ULAMEK_ISTOTNOSCI = 0.02;

/** Ile najważniejszych ruchów kategorii pokazujemy. */
export const LIMIT_RUCHOW = 3;

/** Ile kolejnych okresów w jedną stronę uznajemy za trend. */
export const MIN_SERIA_TRENDU = 2;

/** Formy nazwy okresu: mianownik l. poj., mianownik l. mn. (2-4), dopełniacz l. mn. (5+, "z ostatnich 5 miesięcy"). */
export const FORMY_OKRESU: Record<Granulacja, [string, string, string]> = {
  tydzien: ['tydzień', 'tygodnie', 'tygodni'],
  miesiac: ['miesiąc', 'miesiące', 'miesięcy'],
  rok: ['rok', 'lata', 'lat'],
};
