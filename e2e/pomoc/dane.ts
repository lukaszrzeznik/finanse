import { DZIS_ISO, KONTO_UID } from './stale.ts';

/** Surowy wiersz z bazy: celowo `unknown`, żeby testy mogły podawać też uszkodzone dane. */
export type Rekord = unknown;
type Pola = Record<string, unknown>;

export const konto = (nad: Pola = {}): Rekord => ({ uid: KONTO_UID, nazwa: 'Konto osobiste', iban_koniec: '4821', waluta: 'PLN', saldo: 8423.17, saldo_data: DZIS_ISO, ...nad });

let licznik = 0;
export const transakcja = (data: string, kwota: number, kontrahent: string | null, nad: Pola = {}): Rekord => ({
  id: `t-${++licznik}`, konto_uid: KONTO_UID, data, kwota, kontrahent, opis: '', status: 'BOOK', ...nad,
});

export const reczna = (data: string, kwota: number, kontrahent: string | null, nad: Pola = {}): Rekord => ({ id: `r-${++licznik}`, data, kwota, kontrahent, opis: null, ...nad });

export const migawka = (dzienIso: string, saldo: number, zrodlo: 'odczyt' | 'odtworzone' = 'odczyt', nad: Pola = {}): Rekord => ({ konto_uid: KONTO_UID, dzien: dzienIso, saldo, waluta: 'PLN', zrodlo, ...nad });

/** Dzień miesiąca w formacie RRRR-MM-DD, z przesunięciem o `miesiecyWstecz` od listopada 2026. */
export function dzien(miesiecyWstecz: number, dzienMiesiaca: number): string {
  const indeks = 2026 * 12 + 10 - miesiecyWstecz;
  return `${Math.floor(indeks / 12)}-${String((indeks % 12) + 1).padStart(2, '0')}-${String(dzienMiesiaca).padStart(2, '0')}`;
}

/** Realistyczny zestaw: pensja, czynsz i subskrypcje co miesiąc przez 5 miesięcy, zakupy, restauracje, bieżący miesiąc do 17.11. */
export function zestawStandardowy(): Rekord[] {
  const wpisy: [string, number, string, string][] = [];
  for (let m = 0; m < 5; m++) {
    wpisy.push([dzien(m, 1), 18000 - m * 500, 'Pracodawca Sp. z o.o.', 'Wynagrodzenie']);
    wpisy.push([dzien(m, 5), -1650, 'Spółdzielnia Mieszkaniowa', 'Czynsz']);
    wpisy.push([dzien(m, 9), -49, 'Spotify', 'Subskrypcja']);
    wpisy.push([dzien(m, 12), -59.99, 'Netflix', 'Subskrypcja']);
    wpisy.push([dzien(m, 3), -(120 + m * 17), 'Biedronka', 'Zakupy spożywcze']);
    wpisy.push([dzien(m, 8), -(80 + m * 9), 'Biedronka', 'Zakupy spożywcze']);
    wpisy.push([dzien(m, 14), -(65 + m * 5), 'Restauracja Pod Różą', 'Obiad']);
  }
  return wpisy.filter(([data]) => data <= DZIS_ISO).map(([data, kwota, kontrahent, opis]) => transakcja(data, kwota, kontrahent, { opis }));
}

/** Wiele transakcji naraz (limit 500 wierszy na zapytanie w aplikacji). */
export function wieleTransakcji(ile: number): Rekord[] {
  return Array.from({ length: ile }, (_, i) => transakcja(dzien(i % 6, 1 + (i % 27)), -(10 + (i % 90)), `Sklep ${i % 40}`));
}
