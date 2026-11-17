import { nazwaKafelka } from '../lib/kafelki/nazwaKafelka.ts';
import { kwota } from '../lib/format/kwota.ts';
import { czyPustyKredyt } from '../lib/kredyt/czyPustyKredyt.ts';
import { obliczLtv } from '../lib/kredyt/obliczLtv.ts';
import type { ParametryKredytu } from '../lib/kredyt/typy.ts';

type Props = {
  kredyt: ParametryKredytu;
  przejdzDoHipoteki: () => void;
};

export function KafelekKredyt({ kredyt, przejdzDoHipoteki }: Props) {
  const ltv = obliczLtv(kredyt.pozostalyKapital, kredyt.wartoscNieruchomosci);

  if (czyPustyKredyt(kredyt)) {
    return (
      <article className="kafelek-kokpitu kafelek-kredyt">
        <div className="kafelek-naglowek">
          <span className="etykieta-kicker ogien">{nazwaKafelka('kredyt')}</span>
          <button type="button" className="link drobny" onClick={przejdzDoHipoteki}>Dodaj kredyt ↗</button>
        </div>
        <p className="cichy">Nie dodano kredytu.</p>
      </article>
    );
  }

  return (
    <article className="kafelek-kokpitu kafelek-kredyt">
      <div className="kafelek-naglowek">
        <span className="etykieta-kicker ogien">{nazwaKafelka('kredyt')}</span>
        <button type="button" className="link drobny" onClick={przejdzDoHipoteki}>Kalkulator nadpłat ↗</button>
      </div>

      <div className="kafelek-wartosc-grupa">
        <h3 className="kafelek-wartosc liczby">{kwota(kredyt.pozostalyKapital)}</h3>
        <span className="odznaka-drobna">LTV: <b>{ltv.ltv}%</b></span>
      </div>

      <div className="pasek-postepu">
        <div className="pasek-wypelnienie akcent" style={{ width: `${ltv.udzialWlasnyProcent}%` }} />
      </div>

      <div className="kafelek-stopka-wiersz">
        <span>Twój kapitał w mieszkaniu: <b className="plus liczby">{kwota(ltv.kapitalWlasny)}</b></span>
        <span>Rata: <b className="liczby">{kwota(kredyt.rataMiesieczna)}</b></span>
      </div>
    </article>
  );
}
