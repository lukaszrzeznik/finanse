// Deterministyczne dane próbne do testów: 4 miesiące, bez losowości.
import { dataIso } from '../../pwa/src/lib/analiza/dataIso.ts';
import type { Transakcja } from '../../pwa/src/lib/dane/typy.ts';
import { dataMiesiaca } from './dataMiesiaca.ts';
import { CO_MIESIAC, WYJSCIA, ZAKUPY } from './stale.ts';

export function generujTransakcje(dzis: Date): Transakcja[] {
  const wynik: Transakcja[] = [];
  const dzisIso = dataIso(dzis);
  let n = 0;
  const dodaj = (kontoUid: string, data: string, kwota: number, kontrahent: string, opis: string) => {
    if (data <= dzisIso) wynik.push({ id: `t${n++}`, kontoUid, data, kwota, kontrahent, opis, status: 'BOOK' });
  };
  for (let m = 0; m < 4; m++) {
    for (const [dzien, kwota, kontrahent, opis] of CO_MIESIAC) {
      dodaj('probne-1', dataMiesiaca(dzis, m, dzien), opis === 'Wynagrodzenie' ? 25000-m*1500 : kwota, kontrahent, opis);
      if (kontrahent === 'Oszczędności') dodaj('probne-2', dataMiesiaca(dzis, m, dzien), 1000, 'Konto osobiste', opis);
    }
    for (let i = 0; i < 9; i++) {
      const [kontrahent, opis] = ZAKUPY[(i + m * 3) % ZAKUPY.length] ?? ['Sklep', ''];
      dodaj('probne-1', dataMiesiaca(dzis, m, 1 + ((i * 3 + m * 2) % 27)), -Math.round((18 + ((i * 37 + m * 11) % 140) + (i % 3) * 0.9) * 100) / 100, kontrahent, opis);
    }
  }
  for (let m = 0; m < 4; m++) {
    for (const [dzien, baza, kontrahent, opis] of WYJSCIA) dodaj('probne-1', dataMiesiaca(dzis, m, dzien), -Math.round(baza * (1 + ((m * 7) % 5) / 10) * 100) / 100, kontrahent, opis);
  }
  dodaj('probne-1', dzisIso, -42.9, 'Biedronka', 'Zakupy spożywcze');
  return wynik;
}
