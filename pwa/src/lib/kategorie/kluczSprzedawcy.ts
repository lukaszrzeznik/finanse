import type { Transakcja } from '../dane/typy.ts';
import { normalizuj } from './normalizuj.ts';

/** Opłata kartą w opisie banku: "NAZWA SKLEPU 12  MIASTO KRAJ 2026-11-15" (dwie spacje oddzielają sklep od miasta). */
const KARTA = /^(.+?)\s{2,}(.+?)\s+[A-Za-z]{3}\s+\d{4}-\d{2}-\d{2}\s*$/;

/** Kod oddziału lub zamówienia: same cyfry, litery i cyfry ("Z6141", "PL0097", "SESSION4099") albo "K.1". Nazwa zaczynająca się od cyfry ("7-ELEVEN") kodem nie jest. */
const czyKod = (s: string): boolean => /^\d+$/u.test(s) || /^\p{L}+\d/u.test(s) || /^\p{L}\.\d+$/u.test(s);

/**
 * Samo imię sklepu z opłaty kartą: bez numerów oddziałów i zamówień ("Z6141", "K.1", "--00", "bolt.eu/o/2611…"),
 * ścieżek adresów i miasta (żeby ta sama sieć w różnych miastach była jednym sprzedawcą).
 */
function slowaSklepu(sklep: string, miasto: string): string[] {
  const miejsca = new Set(normalizuj(miasto).split(/\s+/));
  const slowa = sklep.trim().split(/\s+/).map((s) => s.split('/')[0] ?? '').filter((s) => /\p{L}/u.test(s));
  const czyste = slowa.some((s) => !czyKod(s)) ? slowa.filter((s) => !czyKod(s)) : slowa; // nazwa zaczynająca się od cyfry ("7-ELEVEN", "4F") zostaje
  const bezMiasta = czyste.filter((s) => !miejsca.has(normalizuj(s)));
  return bezMiasta.length > 0 ? bezMiasta : czyste;
}

const rozbijKarte = (opis: string): { sklep: string; miasto: string } | null => {
  const m = KARTA.exec(opis.trim());
  return m?.[1] && m[2] ? { sklep: m[1], miasto: m[2] } : null;
};

/** Klucz sprzedawcy do reguł i uczenia się: kontrahent, a gdy bank go nie podaje (płatności kartą) nazwa sklepu z opisu. Pusty = nie da się ustalić. */
export function kluczSprzedawcy(t: Pick<Transakcja, 'kontrahent' | 'opis'>): string {
  const kontrahent = normalizuj(t.kontrahent);
  if (kontrahent !== '') return kontrahent;
  const karta = rozbijKarte(t.opis);
  return karta ? normalizuj(slowaSklepu(karta.sklep, karta.miasto).join(' ')) : '';
}

/** Nazwa sprzedawcy do pokazania człowiekowi (oryginalna pisownia, bez numerów oddziałów). */
export function etykietaSprzedawcy(t: Pick<Transakcja, 'kontrahent' | 'opis'>): string {
  const karta = t.kontrahent.trim() ? null : rozbijKarte(t.opis);
  return t.kontrahent.trim() || (karta ? slowaSklepu(karta.sklep, karta.miasto).join(' ') : '');
}

/** Miasto z opłaty kartą (znormalizowane) albo pusty tekst. Służy do odsiewania nazw miejscowości z uczenia się. */
export const miastoZKarty = (opis: string): string => normalizuj(rozbijKarte(opis)?.miasto ?? '');

/** Miasto z opłaty kartą w oryginalnej pisowni albo pusty tekst. */
export const miastoKarty = (opis: string): string => rozbijKarte(opis)?.miasto.trim() ?? '';
