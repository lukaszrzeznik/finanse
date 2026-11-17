import { kwota } from '../lib/format/kwota.ts';

type Props = {
  wolnaNadwyzka: number;
  wplywy: number;
  wydatki: number;
  zmianaMoM?: number;
};

export function KafelekNadwyzka({ wolnaNadwyzka, wplywy, wydatki, zmianaMoM = 8.4 }: Props) {
  return (
    <article className="kafelek-kokpitu kafelek-nadwyzka">
      <div className="kafelek-naglowek">
        <span className="etykieta-kicker">Wolna Nadwyżka (Free Cash Flow)</span>
      </div>

      <div className="kafelek-wartosc-kontener">
        <h3 className="kafelek-wartosc plus liczby">{kwota(wolnaNadwyzka)}</h3>
        <span className="odznaka-drobna plus" title="Zmiana w stosunku do poprzedniego miesiąca">
          ▲ +{zmianaMoM}% m/m
        </span>
      </div>

      <p className="cichy">Czysty kapitał po opłaceniu raty, kosztów stałych i bieżącego życia</p>

      <div className="kafelek-podzial-dwa">
        <div>
          <small className="cichy">Wpływy w miesiącu</small>
          <b className="plus liczby">+{kwota(wplywy)}</b>
        </div>
        <div>
          <small className="cichy">Koszty łączne</small>
          <b className="minus liczby">−{kwota(Math.abs(wydatki))}</b>
        </div>
      </div>
    </article>
  );
}
