import { normalizuj } from './normalizuj.ts';

/** Identyfikator z nazwy ("Zdrowie i sport" -> "zdrowie-i-sport"), unikalny względem `zajete` (dopisuje -2, -3...). */
export function slugKategorii(nazwa: string, zajete: string[]): string {
  const baza = normalizuj(nazwa).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'kategoria';
  let id = baza;
  for (let i = 2; zajete.includes(id); i++) id = `${baza}-${i}`;
  return id;
}
