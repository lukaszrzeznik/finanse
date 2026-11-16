import type { Podsumowanie } from '../lib/analiza/typy.ts';
import { kwota } from '../lib/format/kwota.ts';

export function Miesiac({ suma }: { suma: Podsumowanie }) {
  return (
    <section className="miesiac" aria-label="Podsumowanie miesiąca">
      <div className="trzy">
        <div><small>Wpływy</small><b className="plus liczby">{kwota(suma.wplywy)}</b></div>
        <div><small>Wydatki</small><b className="liczby">{kwota(suma.wydatki)}</b></div>
        <div><small>Bilans</small><b className={suma.bilans < 0 ? 'minus liczby' : 'plus liczby'}>{kwota(suma.bilans)}</b></div>
      </div>
    </section>
  );
}
