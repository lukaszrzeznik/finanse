import { nazwaKafelka } from '../lib/kafelki/nazwaKafelka.ts';
import { motion } from 'motion/react';
import { kwota } from '../lib/format/kwota.ts';
import type { WynikRunway } from '../lib/executive/typy.ts';

type Props = {
  runway: WynikRunway;
  otworzRytual?: () => void;
};

export function KartaRunway({ runway, otworzRytual }: Props) {
  const procentDoCelu = Math.min(
    100,
    Math.round((runway.plynneSrodki / (runway.kolejnyCelMiesiace * runway.miesiecznyBurnRate)) * 100),
  );

  return (
    <article className="kafelek-kokpitu kafelek-runway">
      <div className="kafelek-naglowek">
        <span className="etykieta-kicker ogien">{nazwaKafelka('runway')}</span>
        <span className="odznaka-drobna"><b>{runway.poziomTekst}</b></span>
      </div>

      <div className="runway-glowny">
        <h3 className="kafelek-wartosc plus liczby">
          {runway.miesiaceWolnosci} <span className="jednostka">msc</span>
        </h3>
        <p className="cichy">
          Tyle miesięcy przeżyjesz bez ani jednej godziny pracy (Burn rate: <b>{kwota(runway.miesiecznyBurnRate)}/msc</b>).
        </p>
      </div>

      <div className="kamien-pasek-kontener">
        <div className="pasek-postepu">
          <motion.div
            className="pasek-wypelnienie akcent"
            style={{ width: `${procentDoCelu}%` }}
            layout
          />
        </div>
        <div className="kafelek-stopka-wiersz">
          <span>Cel: <b>{runway.kolejnyCelMiesiace} msc spokoju</b> ({procentDoCelu}%)</span>
          {runway.brakDoKolejnegoPoziomu > 0 ? (
            <span className="cichy">Brakuje: <b className="liczby">{kwota(runway.brakDoKolejnegoPoziomu)}</b></span>
          ) : (
            <span className="plus">Osiągnięto!</span>
          )}
        </div>
      </div>

      {otworzRytual && (
        <button type="button" className="link drobny" onClick={otworzRytual}>
          Zasil poduszkę w Rytuale Wypłaty ›
        </button>
      )}
    </article>
  );
}
