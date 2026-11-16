import type { Konto, Transakcja } from '../dane/typy.ts';
import { czyWlasny } from './czyWlasny.ts';
import { dataIso } from './dataIso.ts';
import { mediana } from './mediana.ts';
import type { Cykliczna } from './typy.ts';

/** Wydatek jest cykliczny, gdy wraca w >= 3 różnych miesiącach, w podobnej kwocie (±15%) i o podobnym dniu (±4). */
export function wykryjCykliczne(transakcje: Transakcja[], konta: Konto[], dzis: Date): Cykliczna[] {
  const grupy = new Map<string, Transakcja[]>();
  for (const t of transakcje) {
    if (t.kwota >= 0 || czyWlasny(t, konta) || !t.kontrahent) continue;
    const k = t.kontrahent.toLowerCase();
    grupy.set(k, [...(grupy.get(k) ?? []), t]);
  }
  const wynik: Cykliczna[] = [];
  for (const wiersze of grupy.values()) {
    if (new Set(wiersze.map((t) => t.data.slice(0, 7))).size < 3) continue;
    const kwota = mediana(wiersze.map((t) => t.kwota));
    const dzien = Math.round(mediana(wiersze.map((t) => Number(t.data.slice(8, 10)))));
    const stabilna = wiersze.every((t) => Math.abs(t.kwota - kwota) <= Math.abs(kwota) * 0.15 && Math.abs(Number(t.data.slice(8, 10)) - dzien) <= 4);
    if (!stabilna) continue;
    let kandydat = new Date(dzis.getFullYear(), dzis.getMonth(), dzien);
    if (dataIso(kandydat) < dataIso(dzis)) kandydat = new Date(dzis.getFullYear(), dzis.getMonth() + 1, dzien);
    wynik.push({ kontrahent: wiersze[0]?.kontrahent ?? '', kwota, dzien, nastepna: dataIso(kandydat) });
  }
  return wynik.sort((a, b) => a.nastepna.localeCompare(b.nastepna));
}
