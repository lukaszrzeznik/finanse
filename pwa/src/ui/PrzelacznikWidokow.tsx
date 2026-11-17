import type { Ekran } from '../lib/nawigacja/typy.ts';
import { Segmenty } from './Segmenty.tsx';

type Props = { ekran: 'transakcje' | 'kategorie'; zmien: (e: Ekran) => void; doRozstrzygniecia: number };

/** Transakcje i Kategorie w jednej zakładce: dotknięcie albo przesunięcie palcem przełącza widok. */
export function PrzelacznikWidokow({ ekran, zmien, doRozstrzygniecia }: Props) {
  const opcje: ['transakcje' | 'kategorie', string][] = [['transakcje', 'Lista'], ['kategorie', doRozstrzygniecia > 0 ? `Kategorie (${doRozstrzygniecia})` : 'Kategorie']];
  return <div className="przelacznik-widokow"><Segmenty etykieta="Widok zakładki Transakcje" opcje={opcje} wartosc={ekran} zmien={zmien} /></div>;
}
