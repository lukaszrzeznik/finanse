import { useState } from 'react';

type Props<T extends string> = { opcje: [T, string][]; wartosc: T; zmien: (w: T) => void; etykieta: string };

/** Segmenty ze wspólnym wskaźnikiem; klawiatura przełącza natychmiast. */
export function Segmenty<T extends string>({ opcje, wartosc, zmien, etykieta }: Props<T>) {
  const [bezRuchu, ustawBezRuchu] = useState(false);
  const indeks = opcje.findIndex(([w]) => w === wartosc);
  return (
    <div className="przelacznik" role="radiogroup" aria-label={etykieta} data-bez-ruchu={bezRuchu}>
      {indeks >= 0 && <span className="segment-wskaznik" aria-hidden="true" style={{ width: `calc((100% - 2 * var(--s1) - ${opcje.length - 1} * var(--s1)) / ${opcje.length})`, transform: `translateX(calc(${indeks} * (100% + var(--s1))))` }} />}
      {opcje.map(([w, nazwa]) => (
        <button key={w} type="button" role="radio" aria-checked={wartosc === w} className={wartosc === w ? 'aktywny' : ''} onClick={(e) => { ustawBezRuchu(e.detail === 0); zmien(w); }}>{nazwa}</button>
      ))}
    </div>
  );
}
