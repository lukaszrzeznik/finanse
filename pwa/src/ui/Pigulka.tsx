// Szklana pigułka z nawigacją po miesiącach.
import { motion } from 'motion/react';
import { nazwaMiesiaca } from '../lib/format/nazwaMiesiaca.ts';
import { PRESS, SKALA_PRESS_MALY } from '../lib/ruch/ustawienia.ts';

type Props = { miesiac: string; poprzedni: (() => void) | null; nastepny: (() => void) | null };

export function Pigulka({ miesiac, poprzedni, nastepny }: Props) {
  return (
    <nav className="pigulka szklo" aria-label="Wybór miesiąca">
      <motion.button type="button" aria-label="Poprzedni miesiąc" disabled={!poprzedni} whileTap={{ scale: SKALA_PRESS_MALY }} transition={PRESS} onClick={poprzedni ?? undefined}>‹</motion.button>
      <span aria-live="polite">{nazwaMiesiaca(miesiac)}</span>
      <motion.button type="button" aria-label="Następny miesiąc" disabled={!nastepny} whileTap={{ scale: SKALA_PRESS_MALY }} transition={PRESS} onClick={nastepny ?? undefined}>›</motion.button>
    </nav>
  );
}
