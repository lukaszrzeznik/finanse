import type { Podsumowanie, ZmianyOkresow } from '../lib/analiza/typy.ts';
import { kwota } from '../lib/format/kwota.ts';
import { OdznakaZmiany } from './OdznakaZmiany.tsx';

type Props = { suma: Podsumowanie; zmiany?: ZmianyOkresow };

export function Miesiac({ suma, zmiany }: Props) {
  const odznaki = (klucz: 'wplywy' | 'wydatki' | 'bilans') => zmiany && (
    <span className="odznaki-zmiany">
      <OdznakaZmiany wartosc={zmiany.mm?.[klucz] ?? null} etykieta="m/m" zlyWzrost={klucz === 'wydatki'} />
      <OdznakaZmiany wartosc={zmiany.rr?.[klucz] ?? null} etykieta="r/r" zlyWzrost={klucz === 'wydatki'} />
    </span>
  );
  return (
    <section className="miesiac" aria-label="Podsumowanie miesiąca">
      <div className="trzy">
        <div><small>Wpływy</small><b className="plus liczby">{kwota(suma.wplywy)}</b>{odznaki('wplywy')}</div>
        <div><small>Wydatki</small><b className="liczby">{kwota(suma.wydatki)}</b>{odznaki('wydatki')}</div>
        <div><small>Bilans</small><b className={suma.bilans < 0 ? 'minus liczby' : 'plus liczby'}>{kwota(suma.bilans)}</b>{odznaki('bilans')}</div>
      </div>
    </section>
  );
}
