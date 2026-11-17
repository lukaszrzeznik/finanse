import { useMemo } from 'react';
import { useSesja } from './hooks/useSesja.ts';
import { zrodloSupabase } from './lib/dane/zrodloSupabase.ts';
import { klient } from './lib/klient/klient.ts';
import { DostawcaUstawien } from './ui/DostawcaUstawien.tsx';
import { Tlo } from './ui/Tlo.tsx';
import { FiltrySzkla } from './ui/FiltrySzkla.tsx';
import { Dane } from './ui/Dane.tsx';
import { Logowanie } from './ui/Logowanie.tsx';

/** Aplikacja pokazuje wyłącznie prawdziwe dane z bazy: bez logowania jest tylko ekran logowania. */
export default function App() {
  const zalogowany = useSesja();
  const zrodlo = useMemo(() => (klient ? zrodloSupabase(klient) : null), []);

  if (zalogowany === null) return null;
  const zakres = zalogowany ? `konto:${zalogowany}` : 'gosc';
  const tresc = zalogowany && zrodlo ? <Dane zrodlo={zrodlo} wyloguj={() => void klient?.auth.signOut()} /> : <Logowanie />;
  return <DostawcaUstawien key={zakres} zakres={zakres} userId={typeof zalogowany === 'string' ? zalogowany : ''}><FiltrySzkla /><Tlo />{tresc}</DostawcaUstawien>;
}
