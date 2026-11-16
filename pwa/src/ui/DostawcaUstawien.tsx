// Trzyma ustawienia w stanie, zapisuje je i stosuje do tokenów wyglądu przy każdej zmianie.
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { KontekstUstawien } from '../lib/ustawienia/kontekst.ts';
import { DOMYSLNE } from '../lib/ustawienia/stale.ts';
import { wczytajUstawienia } from '../lib/ustawienia/wczytajUstawienia.ts';
import { zapiszUstawienia } from '../lib/ustawienia/zapiszUstawienia.ts';
import { zastosujMotyw } from '../lib/ustawienia/zastosujMotyw.ts';
import type { Ustawienia } from '../lib/ustawienia/typy.ts';

export function DostawcaUstawien({ children }: { children: ReactNode }) {
  const [ustawienia, setUstawienia] = useState<Ustawienia>(wczytajUstawienia);
  useEffect(() => { zastosujMotyw(ustawienia); zapiszUstawienia(ustawienia); }, [ustawienia]);
  const wartosc = useMemo(() => ({
    ustawienia,
    zmien: (czesc: Partial<Ustawienia>) => setUstawienia((u) => ({ ...u, ...czesc })),
    resetuj: () => setUstawienia(u=>({...DOMYSLNE,kategoriePozycji:u.kategoriePozycji,kapital:u.kapital})),
  }), [ustawienia]);
  return <KontekstUstawien.Provider value={wartosc}>{children}</KontekstUstawien.Provider>;
}
