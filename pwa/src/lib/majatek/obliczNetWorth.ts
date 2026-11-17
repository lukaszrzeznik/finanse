import type { Konto } from '../dane/typy.ts';
import type { ParametryKredytu } from '../kredyt/typy.ts';

export type PodsumowanieNetWorth = {
  /** Całkowity majątek netto: aktywa płynne + wartość mieszkania - pozostały dług kredytowy. */
  majatekNetto: number;
  /** Środki płynne na kontach bankowych i oszczędnościowych. */
  plynneAktywa: number;
  /** Wartość rynkowa nieruchomości. */
  wartoscNieruchomosci: number;
  /** Pozostały kapitał długu hipotecznego. */
  dlugHipoteczny: number;
  /** Kapitał własny zgromadzony w nieruchomości (Equity). */
  kapitalNieruchomosci: number;
};

export function obliczNetWorth(konta: Konto[], kredyt: ParametryKredytu): PodsumowanieNetWorth {
  const plynneAktywa = konta.reduce((suma, k) => suma + (k.saldo || 0), 0);
  const dlugHipoteczny = Math.max(0, kredyt.pozostalyKapital);
  const wartoscNieruchomosci = Math.max(0, kredyt.wartoscNieruchomosci);
  const kapitalNieruchomosci = Math.max(0, wartoscNieruchomosci - dlugHipoteczny);
  const majatekNetto = plynneAktywa + kapitalNieruchomosci;

  return {
    majatekNetto,
    plynneAktywa,
    wartoscNieruchomosci,
    dlugHipoteczny,
    kapitalNieruchomosci,
  };
}
