import { zmianaProcentowa } from '../analiza/zmianaProcentowa.ts';
import type { Konto, Transakcja } from '../dane/typy.ts';
import { wydatkiWgKategoriiZakresu } from '../kategorie/wydatkiWgKategoriiZakresu.ts';
import type { DefinicjaKategorii, IdKategorii, Regula } from '../kategorie/typy.ts';
import { poprzedniDoTegoSamegoDnia } from './poprzedniDoTegoSamegoDnia.ts';
import type { Okres } from './typy.ts';

export type WierszKategoriiOkresu = { kategoria: IdKategorii; nazwa: string; suma: number; udzial: number; poprzednio: number; procent: number | null };

/** Wszystkie kategorie z wydatkami w okresie: suma, udział i zmiana względem poprzedniego okresu (ten sam fragment), od największej. */
export function kategorieOkresu(transakcje: Transakcja[], konta: Konto[], o: Okres, dzisIso: string, kategorie: DefinicjaKategorii[], reguly: Regula[]): WierszKategoriiOkresu[] {
  const poprzedni = poprzedniDoTegoSamegoDnia(o, dzisIso);
  const teraz = wydatkiWgKategoriiZakresu(transakcje, konta, o.od, o.do, kategorie, reguly);
  const przedtem = wydatkiWgKategoriiZakresu(transakcje, konta, poprzedni.od, poprzedni.do, kategorie, reguly);
  const sumyTeraz = new Map(teraz.map((w) => [w.kategoria, w]));
  const sumyPrzedtem = new Map(przedtem.map((w) => [w.kategoria, w.suma]));
  // Także kategorie, w których wydatki były tylko w poprzednim okresie (spadek do zera), żeby suma poprzednia grupy była pełna.
  const nazwy = new Map([...przedtem, ...teraz].map((w) => [w.kategoria, w.nazwa]));
  return [...nazwy.entries()]
    .map(([id, nazwa]): WierszKategoriiOkresu => {
      const t = sumyTeraz.get(id);
      const suma = t?.suma ?? 0;
      const p = sumyPrzedtem.get(id) ?? 0;
      return { kategoria: id, nazwa, suma, udzial: t?.udzial ?? 0, poprzednio: p, procent: zmianaProcentowa(suma, p) };
    })
    .sort((a, b) => b.suma - a.suma || b.poprzednio - a.poprzednio);
}
