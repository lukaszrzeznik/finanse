import type { Ekran } from '../lib/nawigacja/typy.ts';
import { Pigulka } from './Pigulka.tsx';

const TYTULY = { start: 'Twój kapitał. Twój kierunek.', transakcje: 'Transakcje', kategorie: 'Kategorie', analiza: 'Twoje finanse w liczbach', plan: 'Plan budowania kapitału', hipoteka: 'Hipoteka' };
type Props = { ekran: Ekran; miesiac: string; poprzedni: (() => void) | null; nastepny: (() => void) | null };
export function NaglowekEkranu({ ekran, miesiac, poprzedni, nastepny }: Props) {
  return (
    <div className="naglowek-ekranu">
      <div className="naglowek-teksty">
        <p className="nadtytul">{ekran === 'start' ? 'Majątek i rozwój' : ekran === 'analiza' ? 'Analiza' : ekran === 'kategorie' ? 'Uczenie się' : ekran === 'plan' || ekran === 'hipoteka' ? 'Plan' : 'Historia'}</p>
        <h1 tabIndex={-1}>{TYTULY[ekran]}</h1>
      </div>
      {ekran !== 'hipoteka' && ekran !== 'analiza' && ekran !== 'kategorie' && <Pigulka miesiac={miesiac} poprzedni={poprzedni} nastepny={nastepny} />}
    </div>
  );
}
