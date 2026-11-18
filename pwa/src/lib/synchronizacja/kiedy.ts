import { STREFA } from './stale.ts';

const GODZINA = new Intl.DateTimeFormat('pl-PL', { timeZone: STREFA, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
const DZIEN = new Intl.DateTimeFormat('en-CA', { timeZone: STREFA, year: 'numeric', month: '2-digit', day: '2-digit' });
const DZIEN_MIESIAC = new Intl.DateTimeFormat('pl-PL', { timeZone: STREFA, day: 'numeric', month: 'numeric' });

const dzien = (d: Date): string => DZIEN.format(d);

/** „dziś 06:12”, „wczoraj 21:40”, „jutro 06:00” albo „15.11 06:12” (czas Warszawy). */
export function kiedy(chwila: Date, teraz: Date): string {
  const roznica = (Date.parse(dzien(chwila)) - Date.parse(dzien(teraz))) / 86400e3;
  const godzina = GODZINA.format(chwila);
  const nazwa = roznica === 0 ? 'dziś' : roznica === -1 ? 'wczoraj' : roznica === 1 ? 'jutro' : DZIEN_MIESIAC.format(chwila);
  return `${nazwa} ${godzina}`;
}
