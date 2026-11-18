import { useState } from 'react';

type Props = { wartosc: string; zmien: (v: string) => void };

/** Pole hasła z przyciskiem „pokaż/ukryj” (łatwiej poprawić literówkę na telefonie). */
export function PoleHasla({ wartosc, zmien }: Props) {
  const [widoczne, ustawWidoczne] = useState(false);
  return (
    <span className="pole-hasla">
      <input type={widoczne ? 'text' : 'password'} required placeholder="Hasło" aria-label="Hasło" autoComplete="current-password" value={wartosc} onChange={(e) => zmien(e.target.value)} />
      <button type="button" className="pokaz-haslo" aria-pressed={widoczne} aria-label={widoczne ? 'Ukryj hasło' : 'Pokaż hasło'} onClick={() => ustawWidoczne((w) => !w)}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12Z" /><circle cx="12" cy="12" r="3" />
          {widoczne && <path d="M4 4l16 16" />}
        </svg>
      </button>
    </span>
  );
}
