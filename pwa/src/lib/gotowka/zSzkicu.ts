import { czyDataPoprawna } from './czyDataPoprawna.ts';
import { parsujKwote } from './parsujKwote.ts';
import { MAX_KONTRAHENT, MAX_KWOTA, MAX_OPIS } from './stale.ts';
import type { Szkic, WynikSzkicu } from './typy.ts';

/** Waliduje formularz i buduje pozycję: wydatek dostaje znak minus. `dzis` to RRRR-MM-DD. */
export function zSzkicu(s: Szkic, dzis: string): WynikSzkicu {
  const kwota = parsujKwote(s.kwota);
  if (kwota === null) return { ok: false, blad: 'Podaj kwotę, np. 12,50.' };
  if (kwota <= 0) return { ok: false, blad: 'Kwota musi być większa od zera.' };
  if (kwota > MAX_KWOTA) return { ok: false, blad: 'Kwota jest za duża.' };
  if (!czyDataPoprawna(s.data)) return { ok: false, blad: 'Wybierz poprawną datę.' };
  if (s.data > dzis) return { ok: false, blad: 'Data nie może być z przyszłości.' };
  const kontrahent = s.kontrahent.trim();
  const opis = s.opis.trim();
  if (kontrahent.length > MAX_KONTRAHENT) return { ok: false, blad: `Nazwa może mieć najwyżej ${MAX_KONTRAHENT} znaków.` };
  if (opis.length > MAX_OPIS) return { ok: false, blad: `Opis może mieć najwyżej ${MAX_OPIS} znaków.` };
  return { ok: true, pozycja: { data: s.data, kwota: s.rodzaj === 'wydatek' ? -kwota : kwota, kontrahent, opis } };
}
