import type { Transakcja } from '../dane/typy.ts';
import { czyPasuje } from './czyPasuje.ts';
import { normalizuj } from './normalizuj.ts';
import { ID_INNE } from './stale.ts';
import type { DefinicjaKategorii, IdKategorii, Regula } from './typy.ts';

/** Kategoria transakcji: najpierw reguła z poprawki (po kontrahencie), potem pierwsza kategoria (wg kolejności) ze pasującym słowem, inaczej "Inne". */
export function kategoria(t: Pick<Transakcja, 'kontrahent' | 'opis' | 'kategoriaId'>, kategorie: DefinicjaKategorii[], reguly: Regula[]): IdKategorii {
  if (t.kategoriaId && kategorie.some(k=>k.id === t.kategoriaId)) return t.kategoriaId;
  const kontrahent = normalizuj(t.kontrahent);
  const regula = kontrahent === '' ? undefined : reguly.find((r) => r.kontrahent === kontrahent);
  if (regula && kategorie.some((k) => k.id === regula.kategoria)) return regula.kategoria;
  const tekst = normalizuj(`${t.kontrahent} ${t.opis}`);
  return kategorie.find((k) => k.id !== ID_INNE && k.slowa.some((s) => czyPasuje(tekst, normalizuj(s))))?.id ?? ID_INNE;
}
