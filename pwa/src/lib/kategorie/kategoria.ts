import type { Transakcja } from '../dane/typy.ts';
import { czyPasuje } from './czyPasuje.ts';
import { kluczSprzedawcy } from './kluczSprzedawcy.ts';
import { normalizuj } from './normalizuj.ts';
import { ID_INNE } from './stale.ts';
import type { DefinicjaKategorii, IdKategorii, Regula } from './typy.ts';

/** Kategoria transakcji: najpierw reguła z poprawki (po sprzedawcy, także z opisu płatności kartą), potem pierwsza kategoria (wg kolejności) ze pasującym słowem, inaczej "Inne". */
export function kategoria(t: Pick<Transakcja, 'kontrahent' | 'opis' | 'kategoriaId'>, kategorie: DefinicjaKategorii[], reguly: Regula[]): IdKategorii {
  if (t.kategoriaId && kategorie.some(k=>k.id === t.kategoriaId)) return t.kategoriaId;
  const klucz = kluczSprzedawcy(t);
  // Reguła do usuniętej kategorii jest pomijana (nie zasłania następnej ani słów kluczowych).
  const regula = klucz === '' ? undefined : reguly.find((r) => r.kontrahent === klucz && kategorie.some((k) => k.id === r.kategoria));
  if (regula) return regula.kategoria;
  const tekst = normalizuj(`${t.kontrahent} ${t.opis}`);
  return kategorie.find((k) => k.id !== ID_INNE && k.slowa.some((s) => czyPasuje(tekst, normalizuj(s))))?.id ?? ID_INNE;
}
