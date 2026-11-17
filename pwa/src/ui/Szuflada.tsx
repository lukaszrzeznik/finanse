// Dolna szuflada (materiał szklany). Przeciąganie tylko za uchwyt (formularze w środku działają normalnie).
// Pęd: pozycja docelowa liczona z prędkości puszczenia, tło ściemnia się z przeciągnięciem, focus wraca do wywołującego.
import { AnimatePresence, motion, useDragControls, useMotionValue, useReducedMotion, useTransform, type PanInfo } from 'motion/react';
import { useEffect, useRef, type ReactNode } from 'react';
import { rzut } from '../lib/ruch/rzut.ts';
import { DROGA_TLA_PX, PROG_ZAMKNIECIA_PX, SPREZYNA_SZUFLADY, TLO_SZUFLADY, WYJSCIE_SZUFLADY } from '../lib/ruch/ustawienia.ts';

type Props = { otwarta: boolean; zamknij: () => void; tytul: string; children: ReactNode };

export function Szuflada({ otwarta, zamknij, tytul, children }: Props) {
  const ograniczRuch = useReducedMotion();
  const przeciagniecie = useMotionValue(0);
  const tlo = useTransform(przeciagniecie, [0, DROGA_TLA_PX], [1, 0]);
  const kontrola = useDragControls();
  const ref = useRef<HTMLDivElement>(null);
  const poprzedni = useRef<Element | null>(null);
  const zamknijRef = useRef(zamknij);
  zamknijRef.current = zamknij;

  useEffect(() => {
    if (!otwarta) return;
    poprzedni.current = document.activeElement;
    const klawisz = (e: KeyboardEvent) => {
      if (e.key === 'Escape') zamknijRef.current();
      if (e.key !== 'Tab' || !ref.current) return;
      const pola = [...ref.current.querySelectorAll<HTMLElement>('button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), summary, [tabindex="0"]')].filter(el=>el.getClientRects().length > 0);
      const pierwszy = pola[0], ostatni = pola[pola.length - 1];
      if (!pierwszy || !ostatni) return;
      if (e.shiftKey && (document.activeElement === pierwszy || document.activeElement === ref.current)) { e.preventDefault(); ostatni.focus(); }
      else if (!e.shiftKey && document.activeElement === ostatni) { e.preventDefault(); pierwszy.focus(); }
    };
    przeciagniecie.set(0);
    document.documentElement.classList.add('blokada');
    window.addEventListener('keydown', klawisz);
    ref.current?.focus({ preventScroll: true });
    return () => {
      document.documentElement.classList.remove('blokada');
      window.removeEventListener('keydown', klawisz);
      if (poprzedni.current instanceof HTMLElement) poprzedni.current.focus({ preventScroll: true });
    };
  }, [otwarta, przeciagniecie]);

  const koniec = (_: PointerEvent, info: PanInfo) => {
    if (info.offset.y + rzut(info.velocity.y) > PROG_ZAMKNIECIA_PX) zamknij(); else przeciagniecie.set(0);
  };

  return (
    <AnimatePresence>
      {otwarta && (
        <>
          <motion.div key="tlo" className="tlo" style={{ opacity: tlo }} exit={{ opacity: 0 }} transition={TLO_SZUFLADY} onClick={zamknij} />
          <motion.div key="szuflada" ref={ref} tabIndex={-1} className="szuflada szklo" role="dialog" aria-modal="true" aria-label={tytul}
            initial={{ y: ograniczRuch ? 0 : '100%', opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: ograniczRuch ? 0 : '100%', opacity: 0, transition: ograniczRuch ? { duration: 0 } : WYJSCIE_SZUFLADY }} transition={ograniczRuch ? { duration: 0 } : SPREZYNA_SZUFLADY}
            drag="y" dragListener={false} dragControls={kontrola} dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0.04, bottom: 0.7 }} dragMomentum={false}
            onDrag={(_, i) => przeciagniecie.set(Math.max(0, i.offset.y))} onDragEnd={koniec}>
            <div className="uchwyt-strefa" onPointerDown={(e) => kontrola.start(e)}><div className="uchwyt" aria-hidden="true" /></div>
            <button type="button" className="zamknij-szuflade" aria-label="Zamknij" onClick={zamknij}>×</button>
            <div className="szuflada-tresc">{children}</div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
