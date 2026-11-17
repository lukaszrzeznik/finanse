/** Małe litery bez ogonków (także ł), do porównań niewrażliwych na polskie znaki. */
export const normalizuj = (s: string): string => s.toLowerCase().replace(/ł/g, 'l').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
