import { motion } from 'motion/react';
import { useMemo } from 'react';
import { kwota } from '../lib/format/kwota.ts';
import { obliczStanGryKredytu } from '../lib/kredyt/obliczStanGryKredytu.ts';
import type { OpcjeNadplaty, ParametryKredytu } from '../lib/kredyt/typy.ts';

type Props = {
  kredyt: ParametryKredytu;
  opcje: OpcjeNadplaty;
};

export function KamienieMiloweKredytu({ kredyt, opcje }: Props) {
  const stan = useMemo(
    () => obliczStanGryKredytu(kredyt, opcje),
    [kredyt, opcje],
  );

  return (
    <section className="karta-modul gra-kredyt">
      <div className="naglowek-sekcji">
        <div>
          <span className="etykieta-kicker ogien">Droga do Wolności · Milestones</span>
          <h3>Gra o Kredyt: Odbierz Mieszkanie Bankowi</h3>
        </div>
      </div>

      <div className="podsumowanie-trofeum">
        <div className="trofeum-kafel glow">
          <span className="ikona-trofeum">🛡️</span>
          <div>
            <small>Odebrane odsetki bankowi</small>
            <div className="trofeum-liczba plus liczby">
              {kwota(stan.odebraneOdsetki)}
            </div>
            <span className="drobny-opis">
              {stan.procentOdebranychOdsetek}% z {kwota(stan.odsetkiBankuBazowe)} planowanych odsetek
            </span>
          </div>
        </div>

        <div className="trofeum-kafel">
          <span className="ikona-trofeum">⚡</span>
          <div>
            <small>Data całkowitej wolności</small>
            <div className="trofeum-liczba liczby">{stan.dataWolnosci}</div>
            <span className="drobny-opis">
              Zamiast {stan.dataBazowaKonca} ({stan.zaoszczedzonyCzasTekst} wcześniej)
            </span>
          </div>
        </div>
      </div>

      <div className="lista-kamieni-milowych">
        {stan.kamienieMilowe.map((km) => (
          <div
            key={km.id}
            className={`kamien-karta ${km.osiagniety ? 'odblokowany' : 'w-trakcie'}`}
          >
            <div className="kamien-naglowek">
              <div className="kamien-status-ikona">
                {km.osiagniety ? '✓' : '🎯'}
              </div>
              <div className="kamien-info">
                <strong>{km.nazwa}</strong>
                <p className="cichy">{km.opis}</p>
              </div>
              <div className="kamien-postep-procent liczby">
                {km.osiagniety ? (
                  <span className="odznaka-sukces">ZDOBYTE</span>
                ) : (
                  <span>{km.procentPostepu}%</span>
                )}
              </div>
            </div>

            {!km.osiagniety && (
              <div className="kamien-pasek-kontener">
                <div className="pasek-postepu">
                  <motion.div
                    className="pasek-wypelnienie akcent"
                    style={{ width: `${km.procentPostepu}%` }}
                    layout
                  />
                </div>
                <div className="kamien-brak">
                  Brakuje jeszcze: <b className="liczby">{kwota(km.brakujacaKwota)}</b>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
