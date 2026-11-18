import { useState } from 'react';
import type { Ekran } from '../lib/nawigacja/typy.ts';
import { IkonaEkranu } from './IkonaEkranu.tsx';

const ZAKLADKI: [Ekran, string][] = [
  ['start', 'Start'],
  ['transakcje', 'Transakcje'],
  ['analiza', 'Analiza'],
  ['plan', 'Plan'],
];

type Props = {
  ekran: Ekran;
  zmien: (e: Ekran) => void;
  dodaj?: () => void;
  ukryty: boolean;
};

export function DolnyPasek({ ekran, zmien, ukryty }: Props) {
  // Hipoteka to podwidok Planu, a Kategorie podwidok Transakcji: ich zakładki zostają podświetlone.
  const [bezRuchu, ustawBezRuchu] = useState(false);
  const aktywna: Ekran = ekran === 'hipoteka' ? 'plan' : ekran === 'kategorie' ? 'transakcje' : ekran;
  return (
    <div className={ukryty ? 'dolny nawigacja-dolna ukryty' : 'dolny nawigacja-dolna'} inert={ukryty}>
      <nav className="zakladki szklo dok-ze-wskaznikiem" aria-label="Nawigacja główna" data-bez-ruchu={bezRuchu}>
        <span className="wskaznik-doku" aria-hidden="true" style={{ width: `calc((100% - 2 * var(--s1)) / ${ZAKLADKI.length})`, transform: `translateX(${Math.max(0, ZAKLADKI.findIndex(([id]) => id === aktywna)) * 100}%)` }} />
        {ZAKLADKI.map(([id, nazwa]) => (
          <button
            key={id}
            type="button"
            className={aktywna === id ? 'zakladka wybrana' : 'zakladka'}
            aria-current={aktywna === id ? 'page' : undefined}
            onClick={(e) => { ustawBezRuchu(e.detail === 0); zmien(id); }}
          >
            <IkonaEkranu ekran={id} />
            <span>{nazwa}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
