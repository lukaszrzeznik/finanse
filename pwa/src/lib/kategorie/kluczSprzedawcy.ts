import type { Transakcja } from '../dane/typy.ts';
import { normalizuj } from './normalizuj.ts';

/** Opłata kartą w opisie banku: "NAZWA SKLEPU 12  MIASTO KRAJ 2026-11-15" (dwie spacje oddzielają sklep od miasta). */
const KARTA = /^(.+?)\s{2,}(.+?)\s+[A-Za-z]{3}\s+\d{4}-\d{2}-\d{2}\s*$/;

const rozbijKarte = (opis: string): { sklep: string; miasto: string } | null => {
  const m = KARTA.exec(opis.trim());
  return m?.[1] && m[2] ? { sklep: m[1], miasto: m[2] } : null;
};

/** Klucz sprzedawcy do reguł i uczenia się: kontrahent, a gdy bank go nie podaje (płatności kartą) nazwa sklepu z opisu, bez numerów oddziałów. Pusty = nie da się ustalić. */
export function kluczSprzedawcy(t: Pick<Transakcja, 'kontrahent' | 'opis'>): string {
  const kontrahent = normalizuj(t.kontrahent);
  if (kontrahent !== '') return kontrahent;
  const karta = rozbijKarte(t.opis);
  return karta ? normalizuj(karta.sklep).split(/\s+/).filter((s) => !/^\d+$/.test(s)).join(' ') : '';
}

/** Nazwa sprzedawcy do pokazania człowiekowi (oryginalna pisownia). */
export function etykietaSprzedawcy(t: Pick<Transakcja, 'kontrahent' | 'opis'>): string {
  return t.kontrahent.trim() || rozbijKarte(t.opis)?.sklep.trim() || '';
}

/** Miasto z opłaty kartą (znormalizowane) albo pusty tekst. Służy do odsiewania nazw miejscowości z uczenia się. */
export const miastoZKarty = (opis: string): string => normalizuj(rozbijKarte(opis)?.miasto ?? '');
