// Deterministyczne dane demo: 4 miesiące, bez losowości.
import { dataIso } from '../analiza/dataIso.ts';
import type { Transakcja } from '../dane/typy.ts';
import { dataMiesiaca } from './dataMiesiaca.ts';
import { CO_MIESIAC, ZAKUPY } from './stale.ts';

export function generujTransakcje(dzis: Date): Transakcja[] {
  const wynik: Transakcja[] = [];
  const dzisIso = dataIso(dzis);
  let n = 0;
  const dodaj = (kontoUid: string, data: string, kwota: number, kontrahent: string, opis: string) => {
    if (data <= dzisIso) wynik.push({ id: `t${n++}`, kontoUid, data, kwota, kontrahent, opis, status: 'BOOK' });
  };
  for (let m = 0; m < 4; m++) {
    for (const [dzien, kwota, kontrahent, opis] of CO_MIESIAC) {
      dodaj('demo-1', dataMiesiaca(dzis, m, dzien), kwota, kontrahent, opis);
      if (kontrahent === 'Oszczędności') {
        dodaj('demo-2', dataMiesiaca(dzis, m, dzien), Math.abs(kwota), 'Millennium Konto 360°', opis);
      }
    }
    for (let i = 0; i < 9; i++) {
      const [kontrahent, opis] = ZAKUPY[(i + m * 3) % ZAKUPY.length] ?? ['Sklep', ''];
      dodaj('demo-1', dataMiesiaca(dzis, m, 1 + ((i * 3 + m * 2) % 27)), -Math.round((35 + ((i * 47 + m * 19) % 280) + (i % 3) * 0.9) * 100) / 100, kontrahent, opis);
    }
  }
  dodaj('demo-1', dzisIso, -85.50, 'Lidl', 'Zakupy spożywcze');
  return wynik;
}
