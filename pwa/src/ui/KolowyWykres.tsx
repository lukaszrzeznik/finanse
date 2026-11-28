import { kwota } from '../lib/format/kwota.ts';
import { segmentyKola } from '../lib/kategorie/segmentyKola.ts';
import type { WierszKola } from '../lib/kategorie/typy.ts';

const PROMIEN = 48;
const OBWOD = 2 * Math.PI * PROMIEN;
const PRZERWA = 2;
const LICZBA_KOLOROW = 8;

type Props = { wiersze: WierszKola[]; razem: number };

/** Wykres kołowy wydatków: wycinki to obramowanie okręgu (kolory z tokenów --kat-N), w środku suma. */
export function KolowyWykres({ wiersze, razem }: Props) {
  const segmenty = segmentyKola(wiersze.map((w) => w.udzial), OBWOD, PRZERWA);
  const sumaTekst = kwota(razem);
  const klasaSumy = sumaTekst.length >= 14 ? 'kolo-suma bardzo-dluga liczby' : sumaTekst.length >= 11 ? 'kolo-suma dluga liczby' : 'kolo-suma liczby';
  return (
    <svg className="kolo-wykres" viewBox="0 0 120 120" role="img" aria-label={`Wydatki ${sumaTekst}: ${wiersze.map((w) => `${w.nazwa} ${Math.round(w.udzial * 100)}%`).join(', ')}`}>
      <circle className="kolo-tlo" cx="60" cy="60" r={PROMIEN} />
      {wiersze.map((w, i) => {
        const seg = segmenty[i];
        if (!seg || seg.dlugosc <= 0) return null;
        return (
          <circle key={w.klucz} className={`kolo-segment kat-${(i % LICZBA_KOLOROW) + 1}`} cx="60" cy="60" r={PROMIEN}
            strokeDasharray={`${seg.dlugosc} ${OBWOD - seg.dlugosc}`} strokeDashoffset={-seg.przesuniecie} transform="rotate(-90 60 60)" />
        );
      })}
      <text className="kolo-etykieta" x="60" y="55" textAnchor="middle">Wydatki</text>
      <text className={klasaSumy} x="60" y="70" textAnchor="middle">{sumaTekst}</text>
    </svg>
  );
}
