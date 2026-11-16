import { useMemo, useState } from 'react';
import { useSesja } from './hooks/useSesja.ts';
import { zrodloSupabase } from './lib/dane/zrodloSupabase.ts';
import { zrodloDemo } from './lib/demo/zrodloDemo.ts';
import { klient } from './lib/klient/klient.ts';
import { DostawcaUstawien } from './ui/DostawcaUstawien.tsx';
import { Tlo } from './ui/Tlo.tsx';
import { FiltrySzkla } from './ui/FiltrySzkla.tsx';
import { Dane } from './ui/Dane.tsx';
import { Logowanie } from './ui/Logowanie.tsx';

export default function App() {
  const bezLogowania = import.meta.env.VITE_BEZ_LOGOWANIA === '1';
  const [demo, setDemo] = useState(
    bezLogowania || (import.meta.env.DEV && import.meta.env.VITE_DEMO_PREVIEW === 'true')
  );
  const zalogowany = useSesja();
  const zrodloZywe = useMemo(() => (klient ? zrodloSupabase(klient) : zrodloDemo), []);

  if (zalogowany === null && !demo) return null;
  const zakres=demo?'demo':zalogowany?`konto:${zalogowany}`:'gosc';
  const tresc=demo?<Dane zrodlo={zrodloDemo} demo wyloguj={()=>setDemo(false)}/>:zalogowany?<Dane zrodlo={zrodloZywe} demo={false} wyloguj={()=>void klient?.auth.signOut()}/>:<Logowanie demo={()=>setDemo(true)}/>;
  return <DostawcaUstawien key={zakres} zakres={zakres} userId={!demo&&typeof zalogowany==='string'?zalogowany:''}><FiltrySzkla/><Tlo/>{tresc}</DostawcaUstawien>;
}
