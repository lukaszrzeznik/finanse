import type { ReactNode } from 'react';

type Props = {
  nazwa: string;
  wGore?: () => void;
  wDol?: () => void;
  ukryj: () => void;
  children: ReactNode;
};

/** Nakładka trybu edycji Startu: przesuwanie i ukrywanie kafelka bez otwierania ustawień. */
export function RamkaEdycji({ nazwa, wGore, wDol, ukryj, children }: Props) {
  return (
    <div className="ramka-edycji">
      <div className="ramka-edycji-pasek">
        <span className="ramka-edycji-nazwa">{nazwa}</span>
        <div className="ramka-edycji-narzedzia" role="group" aria-label={`Kafelek: ${nazwa}`}>
          <button type="button" onClick={wGore} disabled={!wGore} aria-label={`${nazwa}: wyżej`}>↑</button>
          <button type="button" onClick={wDol} disabled={!wDol} aria-label={`${nazwa}: niżej`}>↓</button>
          <button type="button" onClick={ukryj} aria-label={`${nazwa}: ukryj`}>✕</button>
        </div>
      </div>
      <div className="ramka-edycji-tresc" inert>{children}</div>
    </div>
  );
}
