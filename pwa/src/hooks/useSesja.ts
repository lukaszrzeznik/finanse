import { useEffect, useState } from 'react';
import { klient } from '../lib/klient/klient.ts';

/** null = jeszcze nie wiadomo, true/false = zalogowany/niezalogowany. */
export function useSesja(): boolean | null {
  const [zalogowany, setZalogowany] = useState<boolean | null>(klient ? null : false);
  useEffect(() => {
    if (!klient) return;
    void klient.auth.getSession().then(({ data }) => setZalogowany(Boolean(data.session)));
    const { data } = klient.auth.onAuthStateChange((_e, sesja) => setZalogowany(Boolean(sesja)));
    return () => data.subscription.unsubscribe();
  }, []);
  return zalogowany;
}
