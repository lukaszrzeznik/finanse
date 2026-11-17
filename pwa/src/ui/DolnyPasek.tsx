import { motion } from 'motion/react';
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
  const aktywna: Ekran = ekran === 'hipoteka' ? 'plan' : ekran === 'kategorie' ? 'transakcje' : ekran;
  return (
    <div className={ukryty ? 'dolny nawigacja-dolna ukryty' : 'dolny nawigacja-dolna'} inert={ukryty}>
      <nav className="zakladki szklo" aria-label="Nawigacja główna">
        {ZAKLADKI.map(([id, nazwa]) => (
          <button
            key={id}
            type="button"
            className={aktywna === id ? 'zakladka wybrana' : 'zakladka'}
            aria-current={aktywna === id ? 'page' : undefined}
            onClick={() => zmien(id)}
          >
            {aktywna === id && (
              <motion.span
                className="soczewka"
                layoutId="aktywna-zakladka"
                transition={{ type: 'spring', stiffness: 440, damping: 36 }}
              />
            )}
            <IkonaEkranu ekran={id} />
            <span>{nazwa}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
