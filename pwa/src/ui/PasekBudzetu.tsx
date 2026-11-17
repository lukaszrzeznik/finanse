// Pasek wykorzystania budżetu ze znacznikiem tempa miesiąca (gdzie "powinieneś" być dziś).
import { motion } from 'motion/react';
import { SPREZYNA_KRESKI } from '../lib/ruch/ustawienia.ts';

type Props = { wykorzystanie: number; tempo: number; przekroczony: boolean };

export function PasekBudzetu({ wykorzystanie, tempo, przekroczony }: Props) {
  const procent = Math.min(100, Math.round(wykorzystanie * 100));
  return (
    <div className={przekroczony ? 'budzet przekroczony' : 'budzet'} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={procent} aria-label="Wykorzystanie budżetu">
      <motion.i initial={{ width: 0 }} animate={{ width: `${procent}%` }} transition={SPREZYNA_KRESKI} />
      {tempo > 0 && tempo < 1 && <b className="tempo" style={{ left: `${tempo * 100}%` }} aria-hidden="true" />}
    </div>
  );
}
