import { czyWlasny } from '../analiza/czyWlasny.ts';
import type { Konto, Transakcja } from '../dane/typy.ts';
import { klasyfikujFilar } from './klasyfikujFilar.ts';
import type { PodsumowanieAlokacji, PozycjaFilaru } from './typy.ts';

export function obliczAlokacje(
  transakcje: Transakcja[],
  konta: Konto[],
  miesiac: string,
  rataKapitalowaKredytu = 0,
): PodsumowanieAlokacji {
  let wplywy = 0;
  let staleKwota = 0;
  let zycieKwota = 0;
  let majatekKwota = 0;

  for (const t of transakcje) {
    if (!t.data.startsWith(miesiac)) continue;

    if (t.kwota > 0) {
      if (!czyWlasny(t, konta)) {
        wplywy += t.kwota;
      }
    } else {
      // Dla wydatków:
      const wlasny = czyWlasny(t, konta);
      const filar = klasyfikujFilar(t);
      const wydatek = Math.abs(t.kwota);

      // Przelew własny na konto oszczędnościowe / majątkowe liczy się jako budowa majątku
      if (wlasny) {
        if (filar === 'majatek') {
          majatekKwota += wydatek;
        }
        continue;
      }

      if (filar === 'stale') staleKwota += wydatek;
      else if (filar === 'majatek') majatekKwota += wydatek;
      else zycieKwota += wydatek;
    }
  }

  const wydatkiCalkowite = staleKwota + zycieKwota + majatekKwota;
  const sumaFilarow = wydatkiCalkowite > 0 ? wydatkiCalkowite : 1;

  const filary: PozycjaFilaru[] = [
    {
      id: 'stale',
      nazwa: 'Koszty Stałe i Zobowiązania',
      kwota: staleKwota,
      udzial: Math.round((staleKwota / sumaFilarow) * 100) / 100,
      opis: 'Kredyt, mieszkanie, rachunki, subskrypcje',
    },
    {
      id: 'zycie',
      nazwa: 'Życie i Komfort',
      kwota: zycieKwota,
      udzial: Math.round((zycieKwota / sumaFilarow) * 100) / 100,
      opis: 'Restauracje, zakupy, podróże, styl życia',
    },
    {
      id: 'majatek',
      nazwa: 'Budowanie Majątku',
      kwota: majatekKwota,
      udzial: Math.round((majatekKwota / sumaFilarow) * 100) / 100,
      opis: 'Nadpłaty kredytu, oszczędności, inwestycje',
    },
  ];

  const wolnaNadwyzka = Math.max(0, wplywy - staleKwota - zycieKwota);
  // Retencja majątku: (zaoszczędzone/zainwestowane + część kapitałowa raty) / wpływy
  const retencjaProcent = wplywy > 0
    ? Math.min(100, Math.round(((majatekKwota + rataKapitalowaKredytu) / wplywy) * 100))
    : 0;

  return {
    wplywy,
    wydatkiCalkowite,
    filary,
    staleKwota,
    zycieKwota,
    majatekKwota,
    retencjaProcent,
    wolnaNadwyzka,
  };
}
