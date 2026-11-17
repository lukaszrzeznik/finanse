import { useEffect, useState } from 'react';
import type { Ekran } from '../lib/nawigacja/typy.ts';

/** Hash pozwala wracać gestem/przyciskiem przeglądarki, bez konfiguracji serwera. */
export function useEkran() {
  const odczytaj = (): Ekran => {
    const hash = window.location.hash.slice(1);
    return hash === 'transakcje' || hash === 'kategorie' || hash === 'analiza' || hash === 'plan' || hash === 'hipoteka' ? hash : 'start';
  };
  const [ekran, ustaw] = useState<Ekran>(odczytaj);
  useEffect(() => {
    const zmiana = () => ustaw(odczytaj());
    window.addEventListener('hashchange', zmiana);
    return () => window.removeEventListener('hashchange', zmiana);
  }, []);
  const zmien = (nowy: Ekran) => { if (nowy !== ekran) window.location.hash = nowy; };
  return { ekran, zmien };
}
