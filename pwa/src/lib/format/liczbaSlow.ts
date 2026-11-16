/** Polska odmiana: 1 słowo, 2-4 słowa, 5+ słów. */
export const liczbaSlow = (n: number): string => (n === 1 ? '1 słowo' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? `${n} słowa` : `${n} słów`);
