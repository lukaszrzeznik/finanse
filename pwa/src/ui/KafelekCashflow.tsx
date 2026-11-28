import { kwota } from '../lib/format/kwota.ts';
import { nazwaKafelka } from '../lib/kafelki/nazwaKafelka.ts';

type Props = {
  wplywy: number;
  /** Wydatki jako liczba ujemna (jak w analizie). */
  wydatki: number;
  bilans: number;
  /** Stopa oszczędzania w % albo null bez wpływów. */
  stopa: number | null;
  /** Zmiana bilansu m/m w % albo null bez porównania. */
  zmiana: number | null;
};

/** Cashflow wybranego miesiąca: wpływy, wydatki i bilans (bez przelewów własnych). */
export function KafelekCashflow({ wplywy, wydatki, bilans, stopa, zmiana }: Props) {
  return (
    <article className="kafelek-kokpitu kafelek-cashflow">
      <div className="kafelek-naglowek">
        <span className="etykieta-kicker">{nazwaKafelka('cashflow')}</span>
        {zmiana !== null && <span className={`odznaka-drobna ${zmiana >= 0 ? 'plus' : 'minus'}`} title="Zmiana bilansu względem poprzedniego miesiąca">{zmiana >= 0 ? '▲ +' : '▼ '}{Math.abs(zmiana).toLocaleString('pl-PL')}% m/m</span>}
      </div>
      <div className="kafelek-wartosc-kontener">
        <h3 className={`kafelek-wartosc liczby ${bilans >= 0 ? 'plus' : 'minus'}`}>{bilans >= 0 ? '+' : '−'}{kwota(Math.abs(bilans))}</h3>
        {stopa !== null && <span className="odznaka-drobna cichy">Oszczędzasz {Math.round(stopa)}% wpływów</span>}
      </div>
      <div className="kafelek-podzial-dwa">
        <div><small className="cichy">Wpływy</small><b className="plus liczby">+{kwota(wplywy)}</b></div>
        <div><small className="cichy">Wydatki</small><b className="minus liczby">−{kwota(Math.abs(wydatki))}</b></div>
      </div>
    </article>
  );
}
