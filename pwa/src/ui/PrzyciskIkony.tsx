import { motion } from 'motion/react';
import type { NazwaIkony } from '../lib/ikony/sciezki.ts';
import { PRESS, SKALA_PRESS_MALY } from '../lib/ruch/ustawienia.ts';
import { Ikona } from './Ikona.tsx';

type Props = { ikona: NazwaIkony; etykieta: string; kliknij: () => void };

/** Przycisk z samą ikoną: etykieta trafia do aria-label i podpowiedzi (title). */
export function PrzyciskIkony({ ikona, etykieta, kliknij }: Props) {
  return (
    <motion.button type="button" className="ikona-przycisk" aria-label={etykieta} title={etykieta} whileTap={{ scale: SKALA_PRESS_MALY }} transition={PRESS} onClick={kliknij}>
      <Ikona nazwa={ikona} />
    </motion.button>
  );
}
