import { LIMIT_KOLA, NAZWA_POZOSTALE } from './stale.ts';
import type { WierszKategorii, WierszKola } from './typy.ts';

/** Największe kategorie osobno, reszta jako jedno "Pozostałe", żeby koło i lista były czytelne. */
export function grupujKategorie(wiersze: WierszKategorii[], limit = LIMIT_KOLA): WierszKola[] {
  const wKole = (w: WierszKategorii): WierszKola => ({ klucz: w.kategoria, nazwa: w.nazwa, suma: w.suma, udzial: w.udzial, kategoria: w.kategoria });
  if (wiersze.length <= limit) return wiersze.map(wKole);
  const glowne = wiersze.slice(0, Math.max(1, limit - 1)).map(wKole);
  const reszta = wiersze.slice(glowne.length);
  const suma = Math.round(reszta.reduce((s, w) => s + w.suma, 0) * 100) / 100;
  return [...glowne, { klucz: 'pozostale', nazwa: NAZWA_POZOSTALE, suma, udzial: reszta.reduce((s, w) => s + w.udzial, 0), kategoria: null }];
}
