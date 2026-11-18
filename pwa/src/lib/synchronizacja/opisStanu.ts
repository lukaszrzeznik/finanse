import { kiedy } from './kiedy.ts';
import { nastepneZgranie } from './nastepneZgranie.ts';
import { PROG_NIEAKTUALNE_GODZIN, PROG_ZGODY_DNI } from './stale.ts';
import type { OpisStanu, StanSynchronizacji } from './typy.ts';

const dni = (n: number): string => (n === 1 ? '1 dzień' : `${String(n)} dni`);

/**
 * Jedno zdanie o stanie zgrywania z banku i ewentualne ostrzeżenie. Poziomy: ok, uwaga (dane mogą być nieaktualne, zgoda wkrótce wygaśnie),
 * blad (zgoda wygasła albo jej brak: automat nic nie pobierze). Czysta funkcja: zależy tylko od stanu i chwili `teraz`.
 */
export function opisStanu(stan: StanSynchronizacji, teraz: Date): OpisStanu {
  const zgoda = stan.zgodaDo === null ? null : new Date(stan.zgodaDo);
  const ostatni = stan.ostatniOdczyt === null ? null : new Date(stan.ostatniOdczyt);
  if (zgoda === null || zgoda.getTime() <= teraz.getTime()) {
    return { poziom: 'blad', tekst: ostatni ? `Ostatnie zgranie: ${kiedy(ostatni, teraz)}` : 'Dane z banku nie były jeszcze zgrane', ostrzezenie: zgoda === null ? 'Brak aktywnej zgody bankowej: połącz bank ponownie, żeby dane się odświeżały.' : 'Zgoda bankowa wygasła: połącz bank ponownie, żeby dane się odświeżały.' };
  }
  const doKonca = Math.ceil((zgoda.getTime() - teraz.getTime()) / 86400e3);
  const ostrzezenieZgody = doKonca <= PROG_ZGODY_DNI ? `Zgoda bankowa wygasa za ${dni(doKonca)}: odnów ją wcześniej, żeby dane się nie urwały.` : null;
  if (ostatni === null) return { poziom: 'uwaga', tekst: 'Dane z banku nie były jeszcze zgrane', ostrzezenie: ostrzezenieZgody };
  const godzin = (teraz.getTime() - ostatni.getTime()) / 3600e3;
  const nastepne = kiedy(nastepneZgranie(teraz), teraz);
  const podstawa = `Zgrano ${kiedy(ostatni, teraz)} · następne ok. ${nastepne}`;
  if (godzin > PROG_NIEAKTUALNE_GODZIN) return { poziom: 'uwaga', tekst: podstawa, ostrzezenie: ostrzezenieZgody ?? 'Dane mogą być nieaktualne: ostatnie zgranie było dawno temu.' };
  if (stan.ostatniWynik === 'blad') return { poziom: 'uwaga', tekst: podstawa, ostrzezenie: ostrzezenieZgody ?? 'Ostatnia próba zgrania nie udała się; automat spróbuje ponownie.' };
  return { poziom: ostrzezenieZgody ? 'uwaga' : 'ok', tekst: podstawa, ostrzezenie: ostrzezenieZgody };
}
