import type { Budzet } from '../budzety/typy.ts';
import type { Konto } from '../dane/typy.ts';

export const KONTA_DEMO = (zaktualizowano: string): Konto[] => [
  { uid: 'demo-1', nazwa: 'Konto osobiste', ibanKoniec: '4821', waluta: 'PLN', saldo: 8423.17, saldoData: zaktualizowano },
  { uid: 'demo-2', nazwa: 'Oszczędności', ibanKoniec: '9035', waluta: 'PLN', saldo: 25100, saldoData: zaktualizowano },
];

/** Powtarzalne co miesiąc: [dzień miesiąca, kwota, kontrahent, opis] */
export const CO_MIESIAC: [number, number, string, string][] = [
  [10, 4200, 'DTMS Sp. z o.o.', 'Wynagrodzenie'], [8, -1650, 'Wynajem', 'Czynsz'], [9, -49, 'Spotify', 'Rodzina'],
  [10, -210, 'Zdrofit', 'Karnet'], [12, -59.99, 'Netflix', 'Subskrypcja'], [20, -95, 'Orange', 'Abonament'],
  [25, -79, 'UPC', 'Internet'], [11, -1000, 'Oszczędności', 'Odkładanie'],
];

/** Wyjścia (restauracja, kawa, kino): stały dzień na początku miesiąca, zmienna kwota (żeby nie wyglądały na płatność cykliczną). [dzień, kwota bazowa, kontrahent, opis] */
export const WYJSCIA: [number, number, string, string][] = [[2, 62, 'Restauracja Pod Lipą', 'Obiad'], [3, 24, 'Starbucks', 'Kawa'], [5, 58, 'Kino Helios', 'Bilety']];

export const ZAKUPY: [string, string][] = [['Biedronka', 'Zakupy spożywcze'], ['Żabka', 'Przekąski'], ['Lidl', 'Zakupy spożywcze'], ['Orlen', 'Paliwo'], ['Uber', 'Przejazd'], ['Rossmann', 'Drogeria'], ['Pyszne.pl', 'Obiad'], ['Zalando', 'Zamówienie online']];

export const KLUCZ_DEMO_RECZNE = 'finanse.demo.reczne';
export const KLUCZ_DEMO_BUDZETY = 'finanse.demo.budzety';
export const BUDZETY_DEMO: Budzet[] = [{ kategoria: 'jedzenie', limit: 600 }, { kategoria: 'transport', limit: 150 }, { kategoria: 'subskrypcje', limit: 100 }];
