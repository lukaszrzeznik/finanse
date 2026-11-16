import { createContext } from 'react';
import type { Ustawienia } from './typy.ts';

export type WartoscUstawien = { ustawienia: Ustawienia; zmien: (czesc: Partial<Ustawienia>) => void; resetuj: () => void };
export const KontekstUstawien = createContext<WartoscUstawien | null>(null);
