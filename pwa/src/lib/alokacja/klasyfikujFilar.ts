import type { Transakcja } from '../dane/typy.ts';
import { czyPasuje } from '../kategorie/czyPasuje.ts';
import { normalizuj } from '../kategorie/normalizuj.ts';
import { SLOWA_MAJATEK, SLOWA_STALE } from './slowaFilarow.ts';
import type { FilarId } from './typy.ts';

/** Przypisuje transakcję do filaru (majątek, stałe, życie) po słowach kluczowych z lib/alokacja/slowaFilarow.ts. */
export function klasyfikujFilar(t: Transakcja): FilarId {
  const tekst = normalizuj(`${t.kontrahent} ${t.opis}`);
  if (SLOWA_MAJATEK.some((w) => czyPasuje(tekst, w))) return 'majatek';
  if (SLOWA_STALE.some((w) => czyPasuje(tekst, w))) return 'stale';
  return 'zycie';
}
