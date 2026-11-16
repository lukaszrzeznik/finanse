import type { Ekran } from '../lib/nawigacja/typy.ts';
import { Pigulka } from './Pigulka.tsx';

const TYTULY = { start: 'Przegląd finansów', transakcje: 'Transakcje', analiza: 'Twoje finanse w liczbach', plan: 'Zaplanuj swój miesiąc' };
type Props = { ekran: Ekran; miesiac: string; poprzedni: () => void; nastepny: (() => void) | null };
export function NaglowekEkranu({ ekran, miesiac, poprzedni, nastepny }: Props) {
 return <div className="naglowek-ekranu"><p className="nadtytul">{ekran === 'start' ? 'Na co dzień' : ekran === 'analiza' ? 'Analiza' : ekran === 'plan' ? 'Plan' : 'Historia'}</p>
   <h1 tabIndex={-1}>{TYTULY[ekran]}</h1><Pigulka miesiac={miesiac} poprzedni={poprzedni} nastepny={nastepny} />
 </div>;
}
