// Wszystkie parametry ruchu w jednym miejscu (wygląd: tokeny CSS + ten plik).
export const SPREZYNA_SZUFLADY = { type: 'spring', bounce: 0, duration: 0.42 } as const;
export const WYJSCIE_SZUFLADY = { duration: 0.24, ease: [0.32, 0.72, 0, 1] } as const;
export const TLO_SZUFLADY = { duration: 0.2 } as const;
export const SPREZYNA_KRESKI = { type: 'spring', bounce: 0, duration: 0.45 } as const;
export const LICZBA = { duration: 0.5, ease: [0.23, 1, 0.32, 1] } as const;
export const PRESS = { duration: 0.12 } as const;
export const SKALA_PRESS = 0.97;
export const SKALA_PRESS_MALY = 0.94;
export const PROG_ZAMKNIECIA_PX = 140;
export const DROGA_TLA_PX = 320;
export const WSP_RZUTU = 0.25;
export const ZMIANA_MIESIACA = { duration: 0.18, ease: [0.23, 1, 0.32, 1] } as const;
/** Przesuwanie kafelka w trybie edycji Startu: płynne przejście na nowe miejsce i krótkie podświetlenie. */
export const SPREZYNA_PRZESUWANIA = { type: 'spring', bounce: 0.06, duration: 0.42 } as const;
