// Liczba płynnie "dojeżdżająca" do nowej wartości (wartość ruchu, bez przerenderowań Reacta).
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react';
import { useEffect } from 'react';
import { kwota } from '../lib/format/kwota.ts';
import { LICZBA } from '../lib/ruch/ustawienia.ts';

export function Liczba({ wartosc }: { wartosc: number }) {
  const ograniczRuch = useReducedMotion();
  const mv = useMotionValue(wartosc);
  const tekst = useTransform(mv, (v) => kwota(v));
  useEffect(() => {
    if (ograniczRuch) { mv.set(wartosc); return; }
    const a = animate(mv, wartosc, LICZBA);
    return () => a.stop();
  }, [wartosc, mv, ograniczRuch]);
  return <motion.span aria-label={kwota(wartosc)}>{tekst}</motion.span>;
}
