import { dataIso } from '../analiza/dataIso.ts';
import { dodajDni } from './dodajDni.ts';
import { ostatniDzienMiesiaca } from './ostatniDzienMiesiaca.ts';
import type { Granulacja, Okres } from './typy.ts';

/** Okres zawierający dzień: tydzień od poniedziałku, miesiąc kalendarzowy albo rok kalendarzowy. */
export function okresDla(gran: Granulacja, dzien: Date): Okres {
  const rok = dzien.getFullYear();
  const miesiac = dzien.getMonth() + 1;
  if (gran === 'rok') return { gran, od: `${rok}-01-01`, do: `${rok}-12-31` };
  if (gran === 'miesiac') return { gran, od: `${rok}-${String(miesiac).padStart(2, '0')}-01`, do: ostatniDzienMiesiaca(rok, miesiac) };
  const od = dodajDni(dataIso(dzien), -((dzien.getDay() + 6) % 7));
  return { gran, od, do: dodajDni(od, 6) };
}
