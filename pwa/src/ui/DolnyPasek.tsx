// Pływający dolny pasek: wybór miesiąca + dodawanie. Znika (i jest nieaktywny) pod otwartą szufladą.
import { DodajPrzycisk } from './DodajPrzycisk.tsx';
import { Pigulka } from './Pigulka.tsx';

type Props = { miesiac: string; poprzedni: () => void; nastepny: (() => void) | null; dodaj: () => void; ukryty: boolean };

export function DolnyPasek({ miesiac, poprzedni, nastepny, dodaj, ukryty }: Props) {
  return (
    <div className={ukryty ? 'dolny ukryty' : 'dolny'} inert={ukryty}>
      <Pigulka miesiac={miesiac} poprzedni={poprzedni} nastepny={nastepny} />
      <DodajPrzycisk dodaj={dodaj} />
    </div>
  );
}
