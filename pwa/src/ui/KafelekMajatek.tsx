import { kwota } from '../lib/format/kwota.ts';
import type { PodsumowanieNetWorth } from '../lib/majatek/obliczNetWorth.ts';

type Props = {
  netWorth: PodsumowanieNetWorth;
  przejdzDoPlanu: () => void;
  zmianaMoM?: number;
  zmianaYoY?: number;
};

export function KafelekMajatek({ netWorth, przejdzDoPlanu, zmianaMoM = 4.2, zmianaYoY = 18.5 }: Props) {
  return (
    <article className="kafelek-kokpitu kafelek-majatek">
      <div className="kafelek-naglowek">
        <span className="etykieta-kicker">Majątek Netto</span>
        <button type="button" className="link drobny" onClick={przejdzDoPlanu}>Zarządzaj majątkiem ↗</button>
      </div>

      <div className="kafelek-wartosc-kontener">
        <h3 className="kafelek-wartosc plus liczby">{kwota(netWorth.majatekNetto)}</h3>
        <div className="odznaki-trendu" aria-label="Dynamika wzrostu majątku">
          <span className="odznaka-drobna plus" title="Wzrost w stosunku do poprzedniego miesiąca">
            ▲ +{zmianaMoM}% m/m
          </span>
          <span className="odznaka-drobna cichy" title="Wzrost w stosunku do poprzedniego roku">
            +{zmianaYoY}% r/r
          </span>
        </div>
      </div>

      <p className="cichy">Aktywa płynne + wartość mieszkania − pozostały kredyt</p>

      <div className="kafelek-podzial-trzy">
        <div>
          <small className="cichy">Środki na kontach</small>
          <b className="plus liczby">+{kwota(netWorth.plynneAktywa)}</b>
        </div>
        <div>
          <small className="cichy">Wartość mieszkania</small>
          <b className="liczby">{kwota(netWorth.wartoscNieruchomosci)}</b>
        </div>
        <div>
          <small className="cichy">Pozostały kredyt</small>
          <b className="minus liczby">−{kwota(netWorth.dlugHipoteczny)}</b>
        </div>
      </div>
    </article>
  );
}
