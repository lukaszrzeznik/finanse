/** Polska odmiana słowa "rok": 1 rok, 2-4 lata (także 22-24, 32-34...), 5+ lat. */
export const odmianaLat = (l: number): string => (l === 1 ? 'rok' : l % 10 >= 2 && l % 10 <= 4 && (l % 100 < 10 || l % 100 >= 20) ? 'lata' : 'lat');
