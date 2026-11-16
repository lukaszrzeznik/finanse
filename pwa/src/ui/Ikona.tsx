import { SCIEZKI_IKON, type NazwaIkony } from '../lib/ikony/sciezki.ts';

/** Ikona SVG dziedzicząca kolor tekstu (currentColor); dekoracyjna, nazwę podaje przycisk (aria-label). */
export function Ikona({ nazwa }: { nazwa: NazwaIkony }) {
  return (
    <svg className="ikona" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d={SCIEZKI_IKON[nazwa]} />
    </svg>
  );
}
