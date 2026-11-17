import { dodajDni } from './dodajDni.ts';
import { ostatniDzienMiesiaca } from './ostatniDzienMiesiaca.ts';
import type { Okres } from './typy.ts';

/** Przesuwa okres o n okresów tego samego rodzaju (ujemne = wstecz). */
export function przesunOkres(o: Okres, n: number): Okres {
  if (o.gran === 'tydzien') return { gran: o.gran, od: dodajDni(o.od, 7 * n), do: dodajDni(o.do, 7 * n) };
  const [r = 0, m = 1] = o.od.split('-').map(Number);
  if (o.gran === 'rok') return { gran: o.gran, od: `${r + n}-01-01`, do: `${r + n}-12-31` };
  const indeks = r * 12 + (m - 1) + n;
  const rok = Math.floor(indeks / 12);
  const miesiac = (indeks % 12) + 1;
  return { gran: o.gran, od: `${rok}-${String(miesiac).padStart(2, '0')}-01`, do: ostatniDzienMiesiaca(rok, miesiac) };
}
