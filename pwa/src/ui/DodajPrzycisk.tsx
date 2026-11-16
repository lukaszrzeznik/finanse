import { motion } from 'motion/react';
import { PRESS, SKALA_PRESS_MALY } from '../lib/ruch/ustawienia.ts';

export function DodajPrzycisk({ dodaj }: { dodaj: () => void }) {
  return (
    <motion.button type="button" className="dodaj szklo" aria-label="Dodaj pozycję gotówkową" whileTap={{ scale: SKALA_PRESS_MALY }} transition={PRESS} onClick={dodaj}>+</motion.button>
  );
}
