/** Polska odmiana: 1 nowa transakcja, 2-4 nowe transakcje, 5+ nowych transakcji. */
export const nowychTransakcji = (n: number): string =>
  n === 1 ? '1 nowa transakcja' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? `${n} nowe transakcje` : `${n} nowych transakcji`;
