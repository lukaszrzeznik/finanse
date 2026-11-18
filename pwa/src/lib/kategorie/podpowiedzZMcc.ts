import { WIEDZA_MCC } from './wiedzaMcc.ts';
import type { Podpowiedz } from './podpowiedzZWiedzy.ts';
import type { DefinicjaKategorii } from './typy.ts';

/** Podpowiedź kategorii z kodu MCC sprzedawcy; null, gdy kodu brak, nic nie pasuje albo kategorii nie ma w ustawieniach użytkownika. */
export function podpowiedzZMcc(mcc: string | null | undefined, kategorie: DefinicjaKategorii[]): Podpowiedz | null {
  if (!mcc || !/^\d{4}$/.test(mcc)) return null;
  const numer = Number(mcc);
  for (const wpis of WIEDZA_MCC) {
    if (!kategorie.some((k) => k.id === wpis.kategoria)) continue;
    if (wpis.kody.includes(mcc) || (wpis.zakresy ?? []).some(([od, doKodu]) => numer >= od && numer <= doKodu)) {
      return { kategoria: wpis.kategoria, powod: `kod MCC ${mcc} z banku (${wpis.rodzaj})` };
    }
  }
  return null;
}
