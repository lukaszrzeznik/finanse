import { useEffect, useState } from 'react';
import type { WynikZgrania } from '../lib/dane/typy.ts';
import { nowychTransakcji } from '../lib/format/liczbaTransakcji.ts';

const CZAS_KOMUNIKATU_MS = 7000;
export type StanZgrywania = { trwa: boolean; komunikat: string; blad: boolean };

/** Przycisk Zgraj: pobiera dane z banku, po sukcesie odświeża ekran i na chwilę pokazuje wynik. */
export function useZgraj(zgraj: () => Promise<WynikZgrania>, odswiez: () => void): { stan: StanZgrywania; uruchom: () => Promise<void> } {
  const [stan, ustaw] = useState<StanZgrywania>({ trwa: false, komunikat: '', blad: false });
  useEffect(() => {
    if (stan.komunikat === '' || stan.trwa) return;
    const t = setTimeout(() => ustaw({ trwa: false, komunikat: '', blad: false }), CZAS_KOMUNIKATU_MS);
    return () => clearTimeout(t);
  }, [stan]);
  async function uruchom() {
    if (stan.trwa) return;
    ustaw({ trwa: true, komunikat: '', blad: false });
    const wynik = await zgraj().catch((): WynikZgrania => ({ ok: false, blad: 'Nie udało się połączyć z bankiem. Spróbuj za chwilę.' }));
    if (wynik.ok) odswiez();
    ustaw(wynik.ok ? { trwa: false, komunikat: wynik.nowe > 0 ? `Zgrano: ${nowychTransakcji(wynik.nowe)}` : 'Dane aktualne, brak nowych transakcji', blad: false } : { trwa: false, komunikat: wynik.blad, blad: true });
  }
  return { stan, uruchom };
}
