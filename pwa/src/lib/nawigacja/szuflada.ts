import type { Transakcja } from '../dane/typy.ts';
import type { IdKategorii } from '../kategorie/typy.ts';

/** Którą szufladę widać; zawsze najwyżej jedna (null = żadna). Jedno miejsce prawdy zamiast osobnych stanów. */
export type OtwartaSzuflada =
  | { rodzaj: 'transakcja'; transakcja: Transakcja }
  | { rodzaj: 'budzet'; kategoria: IdKategorii | null }
  | { rodzaj: 'dodaj' | 'ustawienia' | 'kategorie' | 'kredyt' | 'uklad' | 'rytual' | 'naDzis' };
