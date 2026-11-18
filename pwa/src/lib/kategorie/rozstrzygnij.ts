import { czyWlasny } from '../analiza/czyWlasny.ts';
import type { Konto, Transakcja } from '../dane/typy.ts';
import { kategoria } from './kategoria.ts';
import { podpowiedzZMcc } from './podpowiedzZMcc.ts';
import { podpowiedzZWiedzy } from './podpowiedzZWiedzy.ts';
import { etykietaSprzedawcy, kluczSprzedawcy, miastoZKarty } from './kluczSprzedawcy.ts';
import { ID_INNE, MIN_DLUGOSC_SLOWA, MIN_DOWODOW, SLOWA_POMIJANE } from './stale.ts';
import type { DefinicjaKategorii, GrupaSprzedawcy, IdKategorii, Regula, Rozstrzygniecia } from './typy.ts';

/** słowo -> kategoria -> różni znani sprzedawcy, przy których to słowo wystąpiło. */
type Dowody = Map<string, Map<IdKategorii, Set<string>>>;
type Trafienie = { kategoria: IdKategorii; slowo: string; sprzedawcy: string[]; pewne: boolean };

const slowaKlucza = (klucz: string, pomijane: Set<string>): string[] =>
  klucz.split(/[^a-z0-9]+/).filter((s) => s.length >= MIN_DLUGOSC_SLOWA && !/\d/.test(s) && !SLOWA_POMIJANE.includes(s) && !pomijane.has(s));

function zbierzDowody(znane: Map<string, IdKategorii>, pomijane: Set<string>): Dowody {
  const dowody: Dowody = new Map();
  for (const [klucz, kat] of znane) {
    for (const slowo of slowaKlucza(klucz, pomijane)) {
      const wKategoriach = dowody.get(slowo) ?? new Map<IdKategorii, Set<string>>();
      wKategoriach.set(kat, (wKategoriach.get(kat) ?? new Set<string>()).add(klucz));
      dowody.set(slowo, wKategoriach);
    }
  }
  return dowody;
}

function najlepszeTrafienie(klucz: string, dowody: Dowody, pomijane: Set<string>): Trafienie | null {
  let wynik: Trafienie | null = null;
  for (const slowo of slowaKlucza(klucz, pomijane)) {
    const wKategoriach = dowody.get(slowo);
    const naj = wKategoriach ? [...wKategoriach.entries()].sort((a, b) => b[1].size - a[1].size)[0] : undefined;
    if (!wKategoriach || !naj) continue;
    const trafienie: Trafienie = { kategoria: naj[0], slowo, sprzedawcy: [...naj[1]], pewne: wKategoriach.size === 1 && naj[1].size >= MIN_DOWODOW };
    if (!wynik || (trafienie.pewne ? 1 : 0) - (wynik.pewne ? 1 : 0) > 0 || (trafienie.pewne === wynik.pewne && trafienie.sprzedawcy.length > wynik.sprzedawcy.length)) wynik = trafienie;
  }
  return wynik;
}

const powod = (t: Trafienie): string => `słowo „${t.slowo}” występuje też przy: ${t.sprzedawcy.slice(0, 3).join(', ')}`;

/**
 * Uczenie się kategorii z Twoich decyzji: sprzedawcy bez kategorii dostają ją samodzielnie, gdy ich nazwa zawiera słowo,
 * które przy co najmniej `MIN_DOWODOW` sprzedawcach z Twoimi regułami zawsze oznaczało tę samą kategorię (nazwy miejscowości z kart są pomijane).
 * Niepewne podpowiedzi i sprzedawcy bez śladu trafiają do `nieznane`, czyli do ręcznej decyzji. Sprzedawca z regułą użytkownika (także "Inne") jest już rozstrzygnięty.
 */
export function rozstrzygnij(transakcje: Transakcja[], konta: Konto[], kategorie: DefinicjaKategorii[], reguly: Regula[]): Rozstrzygniecia {
  const wydatki = transakcje.filter((t) => t.kwota < 0 && !czyWlasny(t, konta));
  const pomijane = new Set(wydatki.flatMap((t) => miastoZKarty(t.opis).split(/[^a-z0-9]+/)).filter((s) => s !== ''));
  // Reguła wskazująca usuniętą kategorię nic nie rozstrzyga: sprzedawca wraca do ręcznej decyzji.
  const maRegule = new Set(reguly.filter((r) => kategorie.some((k) => k.id === r.kategoria)).map((r) => r.kontrahent));
  const znane = new Map<string, IdKategorii>();
  const grupy = new Map<string, GrupaSprzedawcy>();
  const mccSprzedawcy = new Map<string, string>(); // kod MCC z banku (pierwszy znany dla sprzedawcy)
  const teksty = new Map<string, string>(); // kontrahent + opis pierwszej transakcji sprzedawcy: materiał dla wbudowanej wiedzy
  const zeSlowem = new Set<string>(); // sprzedawcy, których część wydatków łapie słowo kluczowe: reguła automatyczna by je przepięła
  for (const t of wydatki) {
    const klucz = kluczSprzedawcy(t);
    if (klucz === '') continue;
    const bazowa = kategoria({ kontrahent: t.kontrahent, opis: t.opis, kategoriaId: undefined }, kategorie, reguly);
    // Dowodem są tylko decyzje użytkownika (reguły), nie słowa kluczowe: ich pomyłki nie mogą się rozmnażać.
    if (bazowa !== ID_INNE) { if (maRegule.has(klucz)) znane.set(klucz, bazowa); else zeSlowem.add(klucz); continue; }
    if (maRegule.has(klucz)) continue;
    const g = grupy.get(klucz) ?? { klucz, etykieta: etykietaSprzedawcy(t), ile: 0, suma: 0, kategoria: null, powod: '' };
    if (kategoria(t, kategorie, reguly) === ID_INNE) { g.ile += 1; g.suma = Math.round((g.suma - t.kwota) * 100) / 100; }
    grupy.set(klucz, g);
    if (!teksty.has(klucz)) teksty.set(klucz, `${t.kontrahent} ${t.opis}`);
    if (t.mcc && !mccSprzedawcy.has(klucz)) mccSprzedawcy.set(klucz, t.mcc);
  }
  const dowody = zbierzDowody(znane, pomijane);
  const auto: GrupaSprzedawcy[] = [];
  const nieznane: GrupaSprzedawcy[] = [];
  for (const g of grupy.values()) {
    if (g.ile === 0 || znane.has(g.klucz)) continue;
    const trafienie = najlepszeTrafienie(g.klucz, dowody, pomijane);
    if (trafienie) (trafienie.pewne && !zeSlowem.has(g.klucz) ? auto : nieznane).push({ ...g, kategoria: trafienie.kategoria, powod: powod(trafienie) });
    else {
      const wiedza = podpowiedzZMcc(mccSprzedawcy.get(g.klucz), kategorie) ?? podpowiedzZWiedzy(teksty.get(g.klucz) ?? '', kategorie);
      nieznane.push(wiedza ? { ...g, kategoria: wiedza.kategoria, powod: wiedza.powod } : g);
    }
  }
  const poSumie = (a: GrupaSprzedawcy, b: GrupaSprzedawcy): number => b.suma - a.suma;
  return { auto: auto.sort(poSumie), nieznane: nieznane.sort(poSumie), reguly: auto.flatMap((g): Regula[] => (g.kategoria ? [{ kontrahent: g.klucz, kategoria: g.kategoria }] : [])) };
}
