import { dodajDni } from './dodajDni.ts';
import { przesunOkres } from './przesunOkres.ts';
import { roznicaDni } from './roznicaDni.ts';
import type { Okres } from './typy.ts';

/** Okres trwa, gdy dzisiejszy dzień mieści się w nim i nie jest jego ostatnim dniem. */
export const czyTrwa = (o: Okres, dzisIso: string): boolean => dzisIso >= o.od && dzisIso < o.do;

/** Okres `n` okresów wstecz; gdy bieżący trwa, ucięty do tego samego dnia okresu (uczciwe porównanie: ten sam fragment). */
export function poprzedniDoTegoSamegoDnia(o: Okres, dzisIso: string, n = 1): Okres {
  const wstecz = przesunOkres(o, -n);
  if (!czyTrwa(o, dzisIso)) return wstecz;
  const koniec = dodajDni(wstecz.od, roznicaDni(o.od, dzisIso));
  return { ...wstecz, do: koniec < wstecz.do ? koniec : wstecz.do };
}
