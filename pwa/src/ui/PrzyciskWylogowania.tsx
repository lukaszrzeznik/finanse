import { useEffect, useState } from 'react';

const CZAS_POTWIERDZENIA_MS = 4000;

/** Wylogowanie wymaga drugiego dotknięcia (i znika po chwili), żeby przypadkowy dotyk nie wylogował z aplikacji. */
export function PrzyciskWylogowania({ wyloguj }: { wyloguj: () => void }) {
  const [pewny, ustawPewny] = useState(false);
  useEffect(() => {
    if (!pewny) return;
    const t = setTimeout(() => ustawPewny(false), CZAS_POTWIERDZENIA_MS);
    return () => clearTimeout(t);
  }, [pewny]);
  const etykieta = pewny ? 'Dotknij jeszcze raz, żeby się wylogować' : 'Wyloguj';
  return (
    <button type="button" className={pewny ? 'przycisk-ikona pewny' : 'przycisk-ikona'} aria-label={etykieta} title={etykieta} onClick={() => (pewny ? wyloguj() : ustawPewny(true))}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M10 4H5v16h5m4-8 4-4-4 4 4 4m-4-4h9" /></svg>
      {pewny && <span className="wylogowanie-pytanie">Na pewno?</span>}
    </button>
  );
}
