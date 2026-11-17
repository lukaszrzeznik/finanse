import { useState } from 'react';
import { aktualnyMiesiac } from '../lib/miesiac/aktualnyMiesiac.ts';
import { przesunMiesiac } from '../lib/miesiac/przesunMiesiac.ts';

export function useMiesiac() {
  const [miesiac, setMiesiac] = useState(aktualnyMiesiac);
  const zmien = (n: number) => setMiesiac((m) => przesunMiesiac(m, n));
  return { miesiac, poprzedni: () => zmien(-1), nastepny: miesiac < aktualnyMiesiac() ? () => zmien(1) : null };
}
