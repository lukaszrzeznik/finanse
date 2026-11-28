import { nazwaKafelka } from '../lib/kafelki/nazwaKafelka.ts';
import { kwota } from '../lib/format/kwota.ts';

type Props = {
  wolnaNadwyzka: number;
  wplywy: number;
  wydatki: number;
  /** Zmiana bilansu m/m w % albo null, gdy brak danych do porównania (wtedy bez odznaki). */
  zmiana: number | null;
};

export function KafelekNadwyzka({ wolnaNadwyzka, wplywy, wydatki, zmiana }: Props) {
  return (
    <article className="kafelek-kokpitu kafelek-nadwyzka">
      <div className="kafelek-naglowek">
        <span className="etykieta-kicker">{nazwaKafelka('nadwyzka')}</span>
      </div>

      <div className="kafelek-wartosc-kontener">
        <h3 className="kafelek-wartosc plus liczby">{kwota(wolnaNadwyzka)}</h3>
        {zmiana !== null && (
          <span className={`odznaka-drobna ${zmiana >= 0 ? 'plus' : 'minus'}`} title="Zmiana w stosunku do poprzedniego miesiąca">
            {zmiana >= 0 ? '▲ +' : '▼ '}{Math.abs(zmiana).toLocaleString('pl-PL')}% m/m
          </span>
        )}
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
