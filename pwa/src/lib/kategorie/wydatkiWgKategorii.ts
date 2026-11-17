import type { Konto, Transakcja } from '../dane/typy.ts';
import type { DefinicjaKategorii, Regula, WierszKategorii } from './typy.ts';
import { wydatkiWgKategoriiZakresu } from './wydatkiWgKategoriiZakresu.ts';

/** Wydatki miesiąca według kategorii (bez przelewów własnych i wpływów), od największej. */
export function wydatkiWgKategorii(transakcje: Transakcja[], konta: Konto[], miesiac: string, kategorie: DefinicjaKategorii[], reguly: Regula[]): WierszKategorii[] {
  return wydatkiWgKategoriiZakresu(transakcje, konta, `${miesiac}-01`, `${miesiac}-31`, kategorie, reguly);
}
