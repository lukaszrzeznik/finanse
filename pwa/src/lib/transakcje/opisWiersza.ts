import { czyWlasny } from '../analiza/czyWlasny.ts';
import type { Konto, Transakcja } from '../dane/typy.ts';
import { ladnaNazwa } from '../format/ladnaNazwa.ts';
import { czyReczna } from '../gotowka/czyReczna.ts';
import { kategoria } from '../kategorie/kategoria.ts';
import { etykietaSprzedawcy, miastoKarty } from '../kategorie/kluczSprzedawcy.ts';
import { IKONY_KATEGORII } from '../kategorie/ikonyKategorii.ts';
import { ID_INNE } from '../kategorie/stale.ts';
import type { DefinicjaKategorii, Regula } from '../kategorie/typy.ts';

export type OpisWiersza = {
  tytul: string;
  podtytul: string;
  /** Znak w awatarze: pierwsza litera nazwy (nigdy "?"). */
  awatar: string;
  /** Ikona kategorii (emoji) dla wydatku z rozpoznaną kategorią; null = pokaż `awatar`. */
  ikona: string | null;
  /** Numer koloru kategorii (1..8) albo null dla wpływów i przelewów własnych. */
  kolor: number | null;
};

const LICZBA_KOLOROW = 8;

/** Co pokazać w wierszu transakcji: czytelna nazwa sprzedawcy (także z opisu płatności kartą), miasto i kategoria zamiast surowego opisu banku. */
export function opisWiersza(t: Transakcja, konta: Konto[], kategorie: DefinicjaKategorii[], reguly: Regula[]): OpisWiersza {
  const wlasny = czyWlasny(t, konta);
  const idKategorii = t.kwota < 0 && !wlasny ? kategoria(t, kategorie, reguly) : null;
  // "Inne" to brak informacji: nie jest ani tytułem, ani podpowiedzią, ani kolorem.
  const indeks = idKategorii === null || idKategorii === ID_INNE ? -1 : kategorie.findIndex((k) => k.id === idKategorii);
  const nazwaKategorii = indeks >= 0 ? (kategorie[indeks]?.nazwa ?? '') : '';
  const sprzedawca = ladnaNazwa(etykietaSprzedawcy(t));
  const wybrana = kategorie.find((k) => k.id === t.kategoriaId)?.nazwa ?? '';
  const tytul = sprzedawca || wybrana || (czyReczna(t) ? 'Gotówka' : 'Transakcja');
  const miasto = ladnaNazwa(miastoKarty(t.opis));
  const reszta = [miasto, nazwaKategorii].filter((x) => x !== '' && x !== tytul);
  const podtytul = wlasny ? 'Przelew własny'
    : czyReczna(t) ? `Gotówka${t.opis ? ` · ${t.opis}` : ''}`
    : reszta.length > 0 ? reszta.join(' · ') : t.opis;
  return { tytul, podtytul, ikona: idKategorii !== null && indeks >= 0 ? (IKONY_KATEGORII[idKategorii] ?? null) : null, awatar: (/\p{L}|\d/u.exec(tytul)?.[0] ?? '•').toUpperCase(), kolor: indeks >= 0 ? (indeks % LICZBA_KOLOROW) + 1 : null };
}
