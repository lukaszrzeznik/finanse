import { useState } from 'react';
import { aktualnyMiesiac } from '../lib/miesiac/aktualnyMiesiac.ts';
import { przesunMiesiac } from '../lib/miesiac/przesunMiesiac.ts';

/** Wybrany miesiąc; cofać można tylko do najstarszego miesiąca z danymi (`najstarszy`), a wprzód do bieżącego. */
export function useMiesiac(najstarszy: string | null) {
  const [miesiac, setMiesiac] = useState(aktualnyMiesiac);
  const zmien = (n: number) => setMiesiac((m) => przesunMiesiac(m, n));
  return {
    miesiac,
    poprzedni: najstarszy !== null && miesiac > najstarszy ? () => zmien(-1) : null,
    nastepny: miesiac < aktualnyMiesiac() ? () => zmien(1) : null,
  };
}
