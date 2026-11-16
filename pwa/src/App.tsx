import { useMemo, useState } from 'react';
import { useSesja } from './hooks/useSesja.ts';
import { zrodloSupabase } from './lib/dane/zrodloSupabase.ts';
import { zrodloDemo } from './lib/demo/zrodloDemo.ts';
import { bezLogowania } from './lib/klient/bezLogowania.ts';
import { klient } from './lib/klient/klient.ts';
import { Dane } from './ui/Dane.tsx';
import { Logowanie } from './ui/Logowanie.tsx';

export default function App() {
  const [demo, setDemo] = useState(false);
  const zalogowany = useSesja();
  const zrodloZywe = useMemo(() => (klient ? zrodloSupabase(klient) : zrodloDemo), []);

  if (bezLogowania()) return <Dane zrodlo={zrodloDemo} demo />;
  if (demo) return <Dane zrodlo={zrodloDemo} demo wyloguj={() => setDemo(false)} />;
  if (zalogowany === null) return null;
  if (!zalogowany) return <Logowanie demo={() => setDemo(true)} />;
  return <Dane zrodlo={zrodloZywe} demo={false} wyloguj={() => void klient?.auth.signOut()} />;
}
