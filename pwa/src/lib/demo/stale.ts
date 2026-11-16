import type { Budzet } from '../budzety/typy.ts';
import type { Konto } from '../dane/typy.ts';

export const KONTA_DEMO = (zaktualizowano: string): Konto[] => [
  { uid: 'demo-1', nazwa: 'Millennium Konto 360°', ibanKoniec: '4821', waluta: 'PLN', saldo: 18450.00, saldoData: zaktualizowano },
  { uid: 'demo-2', nazwa: 'Konto Oszczędnościowe Profit', ibanKoniec: '9035', waluta: 'PLN', saldo: 65000.00, saldoData: zaktualizowano },
];

/** Powtarzalne co miesiąc: [dzień miesiąca, kwota, kontrahent, opis] dla dochodu 20k-40k/msc */
export const CO_MIESIAC: [number, number, string, string][] = [
  [10, 24500, 'Kontrakt B2B / Wynagrodzenie', 'Przelew wynagrodzenia'],
  [15, -4120, 'Bank Millennium', 'Rata kredytu hipotecznego'],
  [16, -3000, 'Bank Millennium', 'Nadpłata kredytu hipotecznego'],
  [8, -850, 'Wspólnota Mieszkaniowa', 'Czynsz administracyjny i zaliczki'],
  [12, -5000, 'Oszczędności', 'Inwestycje i poduszka kapitałowa'],
  [9, -49, 'Spotify', 'Subskrypcja Family'],
  [10, -210, 'Zdrofit', 'Karnet sportowy'],
  [12, -59.99, 'Netflix', 'Plan Premium 4K'],
  [20, -120, 'Orange', 'Światłowód i tel.'],
];

export const ZAKUPY: [string, string][] = [
  ['Biedronka', 'Zakupy spożywcze'],
  ['Restauracja Belvedere', 'Kolacja'],
  ['Lidl', 'Zakupy domowe'],
  ['Orlen', 'Paliwo V-Power'],
  ['Uber Black', 'Przejazd'],
  ['Rossmann', 'Kosmetyki'],
  ['Pyszne.pl', 'Lunch biznesowy'],
  ['Zalando', 'Odzież'],
  ['Apple Store', 'Akcesoria'],
];

export const KLUCZ_DEMO_RECZNE = 'finanse.demo.reczne';
export const KLUCZ_DEMO_BUDZETY = 'finanse.demo.budzety';
export const BUDZETY_DEMO: Budzet[] = [
  { kategoria: 'jedzenie', limit: 3000 },
  { kategoria: 'transport', limit: 1200 },
  { kategoria: 'subskrypcje', limit: 500 },
];
