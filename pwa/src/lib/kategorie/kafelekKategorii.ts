import { IKONY_KATEGORII } from './ikonyKategorii.ts';
import { ID_INNE } from './stale.ts';
import type { DefinicjaKategorii, IdKategorii, KafelekKategorii } from './typy.ts';

const LICZBA_KOLOROW = 8;

/** Ikona i kolor kategorii w wyborze; kolor liczony jak w awatarach listy transakcji (pozycja na liście), "Inne" bez koloru. */
export function kafelekKategorii(kategorie: DefinicjaKategorii[]): (id: IdKategorii) => KafelekKategorii {
  return (id) => {
    const indeks = kategorie.findIndex((k) => k.id === id);
    const nazwa = kategorie[indeks]?.nazwa ?? '';
    const znak = IKONY_KATEGORII[id] ?? (/\p{L}|\d/u.exec(nazwa)?.[0] ?? '•').toUpperCase();
    return { znak, kolor: id === ID_INNE || indeks < 0 ? null : (indeks % LICZBA_KOLOROW) + 1 };
  };
}
