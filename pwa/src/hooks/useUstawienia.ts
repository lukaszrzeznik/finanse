import { useContext } from 'react';
import { KontekstUstawien, type WartoscUstawien } from '../lib/ustawienia/kontekst.ts';

export function useUstawienia(): WartoscUstawien {
  const w = useContext(KontekstUstawien);
  if (!w) throw new Error('useUstawienia poza DostawcaUstawien');
  return w;
}
