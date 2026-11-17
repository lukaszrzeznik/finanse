import { useEffect, useState } from 'react';
import { klient } from '../lib/klient/klient.ts';

/** null = jeszcze nie wiadomo, true/false = zalogowany/niezalogowany. */
export function useSesja(): string | false | null {
  const [zalogowany, setZalogowany] = useState<string | false | null>(klient ? null : false);
  useEffect(() => {
    if (!klient) return;
    void klient.auth.getSession().then(({ data }) => setZalogowany(data.session?.user.id ?? false), () => setZalogowany(false));
    const { data } = klient.auth.onAuthStateChange((_e, sesja) => setZalogowany(sesja?.user.id ?? false));
    return () => data.subscription.unsubscribe();
  }, []);
  return zalogowany;
}
