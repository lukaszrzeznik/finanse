import { dodajDni } from './dodajDni.ts';
import { dzienWarszawski } from './dzienWarszawski.ts';

const CZAS = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Warsaw', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });

/** Najbliższa chwila po `od`, w której w Warszawie jest podana godzina i minuta (uwzględnia czas letni i zimowy). */
export function kolejneUruchomienie(od: Date, godzina: number, minuta: number): Date {
  const dzis = dzienWarszawski(od);
  for (const dzien of [dzis, dodajDni(dzis, 1)]) {
    const kandydat = chwilaWWarszawie(dzien, godzina, minuta);
    if (kandydat.getTime() > od.getTime()) return kandydat;
  }
  return chwilaWWarszawie(dodajDni(dzis, 2), godzina, minuta);
}

/** Moment (UTC), w którym w Warszawie jest dany dzień i godzina: szuka przesunięcia UTC dla tego dnia (1 lub 2 godziny). */
function chwilaWWarszawie(dzien: string, godzina: number, minuta: number): Date {
  const [r = 0, m = 1, d = 1] = dzien.split('-').map(Number);
  for (const przesuniecie of [1, 2]) {
    const kandydat = new Date(Date.UTC(r, m - 1, d, godzina - przesuniecie, minuta));
    const [g, min] = CZAS.format(kandydat).split(':').map(Number);
    if (g === godzina && min === minuta && dzienWarszawski(kandydat) === dzien) return kandydat;
  }
  return new Date(Date.UTC(r, m - 1, d, godzina - 1, minuta));
}
