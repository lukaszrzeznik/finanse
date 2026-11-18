import { nazwaKafelka } from '../lib/kafelki/nazwaKafelka.ts';
import { kwota } from '../lib/format/kwota.ts';
import type { PodsumowanieNetWorth } from '../lib/majatek/obliczNetWorth.ts';

type Props = {
  netWorth: PodsumowanieNetWorth;
  przejdzDoPlanu: () => void;
  /** Zmiana majątku w % (tylko gdy policzona z danych; bez historii saldo nie ma czego porównać). */
  zmianaMoM?: number;
  zmianaYoY?: number;
};

export function KafelekMajatek({ netWorth, przejdzDoPlanu, zmianaMoM, zmianaYoY }: Props) {
  return (
    <article className="kafelek-kokpitu kafelek-majatek">
      <div className="kafelek-naglowek">
        <span className="etykieta-kicker">{nazwaKafelka('majatek')}</span>
        <button type="button" className="link drobny" onClick={przejdzDoPlanu}>Zarządzaj majątkiem ↗</button>
      </div>

      <div className="kafelek-wartosc-kontener">
        <h3 className="kafelek-wartosc plus liczby">{kwota(netWorth.majatekNetto)}</h3>
        {(zmianaMoM !== undefined || zmianaYoY !== undefined) && (
          <div className="odznaki-trendu" aria-label="Dynamika majątku">
            {zmianaMoM !== undefined && <span className="odznaka-drobna plus" title="W stosunku do poprzedniego miesiąca">{zmianaMoM >= 0 ? '▲ +' : '▼ '}{zmianaMoM}% m/m</span>}
            {zmianaYoY !== undefined && <span className="odznaka-drobna cichy" title="W stosunku do poprzedniego roku">{zmianaYoY >= 0 ? '+' : ''}{zmianaYoY}% r/r</span>}
          </div>
        )}
      </div>

      <p className="cichy">Aktywa płynne + wartość mieszkania − pozostały kredyt</p>
      {netWorth.kontaWObcejWalucie > 0 && <p className="cichy drobny">Nie wliczono kont w innych walutach: {netWorth.kontaWObcejWalucie}.</p>}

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
