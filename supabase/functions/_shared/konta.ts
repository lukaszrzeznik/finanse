// Dopasowanie kont po ponownej zgodzie bankowej: nowa sesja ma nowe uid, ale ten sam rachunek (identification_hash).
import type { Konto } from './eb-typy.ts';

export type IstniejaceKonto = { uid: string; identificationHash: string | null; ibanKoniec: string | null; waluta: string | null };

/**
 * uid istniejącego konta, które jest tym samym rachunkiem co `nowe`, albo null. Najpierw stały identification_hash;
 * gdy w bazie go brak (konto sprzed jego zapisywania), końcówka IBAN i waluta, ale tylko gdy dopasowanie jest jednoznaczne.
 * `zajete` to uid już dopasowane do innych nowych kont (jedno stare konto nie może dostać dwóch następców).
 */
export function znajdzStareKonto(nowe: Konto, istniejace: IstniejaceKonto[], zajete: ReadonlySet<string> = new Set()): string | null {
  const kandydaci = istniejace.filter((k) => k.uid !== nowe.uid && !zajete.has(k.uid));
  if (nowe.identificationHash !== null) {
    const poHashu = kandydaci.find((k) => k.identificationHash === nowe.identificationHash);
    if (poHashu !== undefined) return poHashu.uid;
  }
  if (nowe.ibanKoniec !== null) {
    const poIbanie = kandydaci.filter((k) => k.identificationHash === null && k.ibanKoniec === nowe.ibanKoniec && k.waluta === nowe.waluta);
    if (poIbanie.length === 1) return poIbanie[0]?.uid ?? null;
  }
  return null;
}
