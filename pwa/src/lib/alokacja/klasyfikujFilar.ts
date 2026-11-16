import type { Transakcja } from '../dane/typy.ts';
import type { FilarId } from './typy.ts';

const SLOWA_STALE = [
  'kredyt', 'rata', 'bank', 'millennium', 'czynsz', 'wynajem', 'wspolnota', 'spoldzielnia',
  'upc', 'orange', 'play', 'plus', 't-mobile', 'pge', 'tauron', 'enea', 'energa', 'gaz',
  'netflix', 'spotify', 'apple', 'google', 'youtube', 'subskrypcja', 'ubezpieczenie', 'pzu',
];

const SLOWA_MAJATEK = [
  'oszczednosci', 'odkladanie', 'lokata', 'inwestycje', 'etf', 'obligacje',
  'xtb', 'broker', 'gielda', 'crypto', 'binance', 'nadplata', 'skarb',
];

function normalizuj(s: string): string {
  return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

/** Automatycznie klasyfikuje transakcję do jednego z 3 filarów bez potrzeby konfiguracji ze strony użytkownika. */
export function klasyfikujFilar(t: Transakcja): FilarId {
  const tekst = normalizuj(`${t.kontrahent} ${t.opis}`);

  if (SLOWA_MAJATEK.some((w) => tekst.includes(w))) {
    return 'majatek';
  }

  if (SLOWA_STALE.some((w) => tekst.includes(w))) {
    return 'stale';
  }

  return 'zycie';
}
