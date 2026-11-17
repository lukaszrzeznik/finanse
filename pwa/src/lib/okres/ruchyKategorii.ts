import type { Konto, Transakcja } from '../dane/typy.ts';
import { zmianaProcentowa } from '../analiza/zmianaProcentowa.ts';
import { wydatkiWgKategoriiZakresu } from '../kategorie/wydatkiWgKategoriiZakresu.ts';
import type { DefinicjaKategorii, Regula } from '../kategorie/typy.ts';
import { poprzedniDoTegoSamegoDnia } from './poprzedniDoTegoSamegoDnia.ts';
import { LIMIT_RUCHOW, ULAMEK_ISTOTNOSCI } from './stale.ts';
import type { Okres, RuchKategorii } from './typy.ts';

/** Kategorie, które najbardziej zmieniły wydatki względem poprzedniego okresu (ten sam fragment); drobiazgi odsiane. */
export function ruchyKategorii(transakcje: Transakcja[], konta: Konto[], o: Okres, dzisIso: string, kategorie: DefinicjaKategorii[], reguly: Regula[]): RuchKategorii[] {
  const poprzedni = poprzedniDoTegoSamegoDnia(o, dzisIso);
  const teraz = wydatkiWgKategoriiZakresu(transakcje, konta, o.od, o.do, kategorie, reguly);
  const przedtem = wydatkiWgKategoriiZakresu(transakcje, konta, poprzedni.od, poprzedni.do, kategorie, reguly);
  const sumaPrzedtem = przedtem.reduce((s, w) => s + w.suma, 0);
  const prog = sumaPrzedtem * ULAMEK_ISTOTNOSCI;
  const nazwy = new Map([...teraz, ...przedtem].map((w) => [w.kategoria, w.nazwa]));
  const wartosci = (lista: typeof teraz) => new Map(lista.map((w) => [w.kategoria, w.suma]));
  const a = wartosci(teraz), b = wartosci(przedtem);
  return [...nazwy.entries()]
    .map(([id, nazwa]): RuchKategorii => {
      const t = a.get(id) ?? 0, p = b.get(id) ?? 0;
      return { nazwa, teraz: t, poprzednio: p, roznica: Math.round((t - p) * 100) / 100, procent: zmianaProcentowa(t, p) };
    })
    .filter((r) => Math.abs(r.roznica) >= prog && r.roznica !== 0)
    .sort((x, y) => Math.abs(y.roznica) - Math.abs(x.roznica))
    .slice(0, LIMIT_RUCHOW);
}
