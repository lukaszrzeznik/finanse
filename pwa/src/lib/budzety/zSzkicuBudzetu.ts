import { parsujKwote } from '../gotowka/parsujKwote.ts';
import { MAX_KWOTA } from '../gotowka/stale.ts';
import type { DefinicjaKategorii } from '../kategorie/typy.ts';
import type { WynikBudzetu } from './typy.ts';

export function zSzkicuBudzetu(kategoria: string, limit: string, kategorie: DefinicjaKategorii[]): WynikBudzetu {
  if (!kategorie.some((k) => k.id === kategoria)) return { ok: false, blad: 'Wybierz kategorię.' };
  const kwota = parsujKwote(limit);
  if (kwota === null) return { ok: false, blad: 'Podaj limit, np. 400.' };
  if (kwota <= 0) return { ok: false, blad: 'Limit musi być większy od zera.' };
  if (kwota > MAX_KWOTA) return { ok: false, blad: 'Limit jest za duży.' };
  return { ok: true, budzet: { kategoria, limit: kwota } };
}
