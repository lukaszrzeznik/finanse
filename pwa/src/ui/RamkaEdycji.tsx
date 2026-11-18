import { motion, useReducedMotion } from 'motion/react';
import { useRef, useState, type ReactNode } from 'react';
import { SPREZYNA_PRZESUWANIA } from '../lib/ruch/ustawienia.ts';

type Props = {
  nazwa: string;
  wGore?: () => void;
  wDol?: () => void;
  ukryj: () => void;
  children: ReactNode;
};

/**
 * Nakładka trybu edycji Startu: przesuwanie i ukrywanie kafelka bez otwierania ustawień.
 * Po przesunięciu kafelek płynnie jedzie na nowe miejsce, ekran podąża za nim i kafelek krótko się podświetla,
 * żeby było widać, gdzie wylądował (przy ograniczonym ruchu: bez animacji, samo podświetlenie).
 */
export function RamkaEdycji({ nazwa, wGore, wDol, ukryj, children }: Props) {
  const ramka = useRef<HTMLDivElement>(null);
  const [przesunieta, ustawPrzesunieta] = useState(false);
  const ograniczonyRuch = useReducedMotion() === true;
  const przesun = (akcja: () => void) => { ustawPrzesunieta(true); akcja(); };
  const pokaz = () => ramka.current?.scrollIntoView({ block: 'nearest', behavior: ograniczonyRuch ? 'auto' : 'smooth' });
  return (
    <motion.div
      ref={ramka}
      layout={ograniczonyRuch ? false : 'position'}
      transition={SPREZYNA_PRZESUWANIA}
      onLayoutAnimationComplete={() => { if (przesunieta) pokaz(); }}
      onAnimationEnd={(e) => { if (e.animationName === 'przesuniecie-kafelka') ustawPrzesunieta(false); }}
      className={przesunieta ? 'ramka-edycji przesunieta' : 'ramka-edycji'}
    >
      <div className="ramka-edycji-pasek">
        <span className="ramka-edycji-nazwa">{nazwa}</span>
        <div className="ramka-edycji-narzedzia" role="group" aria-label={`Kafelek: ${nazwa}`}>
          <button type="button" onClick={wGore ? () => przesun(wGore) : undefined} disabled={!wGore} aria-label={`${nazwa}: wyżej`}>↑</button>
          <button type="button" onClick={wDol ? () => przesun(wDol) : undefined} disabled={!wDol} aria-label={`${nazwa}: niżej`}>↓</button>
          <button type="button" onClick={ukryj} aria-label={`${nazwa}: ukryj`}>✕</button>
        </div>
      </div>
      <div className="ramka-edycji-tresc" inert>{children}</div>
    </motion.div>
  );
}
