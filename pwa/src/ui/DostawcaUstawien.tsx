// Trzyma ustawienia w stanie, zapisuje je i stosuje do tokenów wyglądu przy każdej zmianie.
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useSynchronizacjaUstawien } from '../hooks/useSynchronizacjaUstawien.ts';
import { KontekstUstawien } from '../lib/ustawienia/kontekst.ts';
import { DOMYSLNE } from '../lib/ustawienia/stale.ts';
import { wczytajUstawienia } from '../lib/ustawienia/wczytajUstawienia.ts';
import { zapiszUstawienia } from '../lib/ustawienia/zapiszUstawienia.ts';
import { zastosujMotyw } from '../lib/ustawienia/zastosujMotyw.ts';
import type { Ustawienia } from '../lib/ustawienia/typy.ts';

export function DostawcaUstawien({ children, zakres, userId }: { children: ReactNode; zakres:string; userId:string }) {
  const [ustawienia, setUstawienia] = useState<Ustawienia>(()=>wczytajUstawienia(zakres));
  const synchronizacja = useSynchronizacjaUstawien(ustawienia,setUstawienia,userId);
  useEffect(() => { zastosujMotyw(ustawienia); zapiszUstawienia(ustawienia,zakres); }, [ustawienia,zakres]);
  const wartosc = useMemo(() => ({
    ustawienia,
    synchronizacja,
    zmien: (czesc: Partial<Ustawienia>) => setUstawienia((u) => ({ ...u, ...czesc })),
    resetuj: () => setUstawienia(u=>({...DOMYSLNE,kategoriePozycji:u.kategoriePozycji,kapital:u.kapital,inteligencja:u.inteligencja,kredyt:u.kredyt,profilB2B:u.profilB2B,rytual:u.rytual,kategorie:u.kategorie,grupy:u.grupy,reguly:u.reguly})),
  }), [ustawienia,synchronizacja]);
  return <KontekstUstawien.Provider value={wartosc}>{children}</KontekstUstawien.Provider>;
}
