import { czyPasuje } from './czyPasuje.ts';
import { normalizuj } from './normalizuj.ts';
import { WIEDZA_SPRZEDAWCOW } from './wiedzaSprzedawcow.ts';
import type { DefinicjaKategorii, IdKategorii } from './typy.ts';

export type Podpowiedz = { kategoria: IdKategorii; powod: string };

/** Podpowiedź kategorii z wbudowanej wiedzy o sprzedawcach dla tekstu (kontrahent + opis); null, gdy nic nie pasuje albo kategorii nie ma w ustawieniach. */
export function podpowiedzZWiedzy(tekst: string, kategorie: DefinicjaKategorii[]): Podpowiedz | null {
  const t = normalizuj(tekst);
  for (const wpis of WIEDZA_SPRZEDAWCOW) {
    if (!kategorie.some((k) => k.id === wpis.kategoria)) continue;
    const slowo = wpis.slowa.find((s) => czyPasuje(t, normalizuj(s)));
    if (slowo) return { kategoria: wpis.kategoria, powod: `rozpoznano „${slowo}” (${wpis.rodzaj})` };
  }
  return null;
}
