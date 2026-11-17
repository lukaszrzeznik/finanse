import { kwota } from '../lib/format/kwota.ts';
import { NAZWY_POPRZEDNIEGO, SKROTY_ZMIANY } from '../lib/okres/stale.ts';
import type { Granulacja, KluczWiersza, WierszZestawienia, Zestawienie } from '../lib/okres/typy.ts';
import { OdznakaZmiany } from './OdznakaZmiany.tsx';

const NAZWY: Record<KluczWiersza, string> = { wplywy: 'Wpływy', wydatki: 'Wydatki', bilans: 'Bilans', stopa: 'Oszczędzanie' };
const pokaz = (klucz: KluczWiersza, v: number | null): string => (v === null ? '—' : klucz === 'stopa' ? `${v.toLocaleString('pl-PL')}%` : kwota(v));

type Props = { zestawienie: Zestawienie; gran: Granulacja };

function Wiersz({ w, gran }: { w: WierszZestawienia; gran: Granulacja }) {
  const jednostka = w.klucz === 'stopa' ? 'pp' : '%';
  const zly = w.klucz === 'wydatki';
  const brak = w.zmiana === null && w.zmianaRok === null;
  return (
    <li className="zestawienie-wiersz">
      <span>{NAZWY[w.klucz]}</span>
      <b className="liczby">{pokaz(w.klucz, w.teraz)}</b>
      <small className="cichy liczby">{NAZWY_POPRZEDNIEGO[gran]}: {pokaz(w.klucz, w.poprzednio)}</small>
      <span className="zmiany-komorka">
        <OdznakaZmiany wartosc={w.zmiana} etykieta={SKROTY_ZMIANY[gran]} zlyWzrost={zly} jednostka={jednostka} />
        {gran === 'miesiac' && <OdznakaZmiany wartosc={w.zmianaRok} etykieta="r/r" zlyWzrost={zly} jednostka={jednostka} />}
        {brak && <span className="cichy">brak porównania</span>}
      </span>
    </li>
  );
}

/** Zestawienie okresu: teraz kontra poprzedni okres (i rok temu dla miesięcy) ze zmianą w procentach. */
export function ZestawienieOkresu({ zestawienie, gran }: Props) {
  return (
    <section className="panel zestawienie-okresu" aria-label="Zestawienie okresu">
      <ul className="zestawienie-lista">{zestawienie.wiersze.map((w) => <Wiersz key={w.klucz} w={w} gran={gran} />)}</ul>
      <p className="cichy drobny">
        {!zestawienie.maPoprzedni ? 'Brak danych z poprzedniego okresu do porównania.' : zestawienie.trwa ? 'Okres trwa: porównuję ten sam fragment poprzedniego okresu.' : 'Porównanie pełnych okresów.'}
      </p>
    </section>
  );
}
