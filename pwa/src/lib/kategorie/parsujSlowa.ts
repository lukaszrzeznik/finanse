import { MAX_SLOW, MAX_SLOWO } from './stale.ts';

/** "biedronka, lidl\nżabka" -> unikalne, przycięte słowa (bez pustych i zbyt długich); limit MAX_SLOW. */
export function parsujSlowa(tekst: string): string[] {
  const widziane = new Set<string>();
  const wynik: string[] = [];
  for (const s of tekst.split(/[,;\n]/).map((x) => x.trim())) {
    const klucz = s.toLowerCase();
    if (s === '' || s.length > MAX_SLOWO || widziane.has(klucz) || wynik.length >= MAX_SLOW) continue;
    widziane.add(klucz);
    wynik.push(s);
  }
  return wynik;
}
