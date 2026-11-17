import { motion } from 'motion/react';
import { GRANULACJE } from '../lib/okres/stale.ts';
import type { Granulacja } from '../lib/okres/typy.ts';
import { PRESS, SKALA_PRESS_MALY } from '../lib/ruch/ustawienia.ts';
import { Segmenty } from './Segmenty.tsx';

type Props = { gran: Granulacja; zmienGran: (g: Granulacja) => void; etykieta: string; poprzedni: () => void; nastepny: (() => void) | null };

/** Wybór skali (tydzień, miesiąc, rok) i przesuwanie po okresach. */
export function NawigatorOkresu({ gran, zmienGran, etykieta, poprzedni, nastepny }: Props) {
  return (
    <div className="nawigator-okresu">
      <Segmenty etykieta="Skala analizy" opcje={GRANULACJE} wartosc={gran} zmien={zmienGran} />
      <nav className="pigulka szklo" aria-label="Wybór okresu">
        <motion.button type="button" aria-label="Poprzedni okres" whileTap={{ scale: SKALA_PRESS_MALY }} transition={PRESS} onClick={poprzedni}>‹</motion.button>
        <span aria-live="polite">{etykieta}</span>
        <motion.button type="button" aria-label="Następny okres" disabled={!nastepny} whileTap={{ scale: SKALA_PRESS_MALY }} transition={PRESS} onClick={nastepny ?? undefined}>›</motion.button>
      </nav>
    </div>
  );
}
