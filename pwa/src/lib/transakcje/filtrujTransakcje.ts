import type { Konto, Transakcja } from '../dane/typy.ts';
import { czyWlasny } from '../analiza/czyWlasny.ts';
import { normalizuj } from '../kategorie/normalizuj.ts';
import { kategoria } from '../kategorie/kategoria.ts';
import type { DefinicjaKategorii, Regula } from '../kategorie/typy.ts';
import type { FiltryTransakcji } from './typy.ts';

export function filtrujTransakcje(lista: Transakcja[], konta: Konto[], kategorie: DefinicjaKategorii[], reguly: Regula[], f: FiltryTransakcji): Transakcja[] {
  const szukaj = normalizuj(f.szukaj.trim());
  const kwotaZapytania = szukaj.replace(/\s/g, '').replace(/zl$/, '').replace(',', '.');
  const liczbaZapytania = /^[+-]?\d+(?:\.\d{1,2})?$/.test(kwotaZapytania) ? Number(kwotaZapytania) : null;
  return lista.filter((t) => {
    const wlasny = czyWlasny(t, konta);
    if (f.konto && t.kontoUid !== f.konto) return false;
    const pasujeKwota = liczbaZapytania !== null && (kwotaZapytania.startsWith('-') ? Math.round(t.kwota * 100) === Math.round(liczbaZapytania * 100) : Math.round(Math.abs(t.kwota) * 100) === Math.round(liczbaZapytania * 100));
    if (szukaj && !normalizuj(`${t.kontrahent} ${t.opis} ${t.kwota}`).includes(szukaj) && !pasujeKwota) return false;
    if (f.rodzaj === 'transfery' && !wlasny) return false;
    if (f.rodzaj === 'wydatki' && (wlasny || t.kwota >= 0)) return false;
    if (f.rodzaj === 'wplywy' && (wlasny || t.kwota <= 0)) return false;
    return !f.kategoria || (!wlasny && t.kwota < 0 && kategoria(t, kategorie, reguly) === f.kategoria);
  });
}
