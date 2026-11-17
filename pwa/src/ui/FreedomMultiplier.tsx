import { nazwaKafelka } from '../lib/kafelki/nazwaKafelka.ts';
import { useState } from 'react';
import { kwota } from '../lib/format/kwota.ts';

type Props = {
  rataKredytu: number;
  kosztyBazy: number;
  dniowkaPoczatkowa?: number;
};

const PRESETY_DNIOWKI = [1200, 1600, 2000, 2500];

export function FreedomMultiplier({ rataKredytu, kosztyBazy, dniowkaPoczatkowa = 1600 }: Props) {
  const [dniowka, setDniowka] = useState<number>(dniowkaPoczatkowa);

  const dniNaRate = Math.round((rataKredytu / dniowka) * 10) / 10;
  const dniNaKoszty = Math.round((kosztyBazy / dniowka) * 10) / 10;
  const dniNaPrzetrwanie = Math.round((dniNaRate + dniNaKoszty) * 10) / 10;
  const dniWMiesiacuRobocze = 21;
  const dniDlaSiebie = Math.max(0, Math.round((dniWMiesiacuRobocze - dniNaPrzetrwanie) * 10) / 10);
  const procentDlaSiebie = Math.round((dniDlaSiebie / dniWMiesiacuRobocze) * 100);

  return (
    <article className="kafelek-kokpitu kafelek-wolnosc-czasu">
      <div className="kafelek-naglowek">
        <span className="etykieta-kicker ogien">{nazwaKafelka('czas_wolnosc')}</span>
        <span className="odznaka-drobna">Stawka: <b>{kwota(dniowka)}/dzień</b></span>
      </div>

      <div className="presety-wplywu">
        {PRESETY_DNIOWKI.map((kw) => (
          <button
            key={kw}
            type="button"
            className={`preset-wplyw ${dniowka === kw ? 'aktywny' : ''}`}
            onClick={() => setDniowka(kw)}
          >
            {kwota(kw)}/dzień
          </button>
        ))}
      </div>

      <div className="wolnosc-statystyki">
        <div className="kafelek-sub-blok">
          <small className="cichy">Rata kredytu</small>
          <strong className="liczby">{dniNaRate} <span className="jednostka">dni</span></strong>
          <span className="drobny-opis">Tyle dni pracy spłaca mieszkanie na cały miesiąc</span>
        </div>

        <div className="kafelek-sub-blok">
          <small className="cichy">Koszty bazowe życia</small>
          <strong className="liczby">{dniNaKoszty} <span className="jednostka">dni</span></strong>
          <span className="drobny-opis">Pokrycie wszystkich rachunków i życia</span>
        </div>

        <div className="kafelek-sub-blok zielony">
          <small className="cichy">Dni dla Ciebie w miesiącu</small>
          <strong className="plus liczby">{dniDlaSiebie} z 21 <span className="jednostka">dni ({procentDlaSiebie}%)</span></strong>
          <span className="drobny-opis">Od {Math.ceil(dniNaPrzetrwanie)}. dnia roboczego zarabiasz wyłącznie na wolność</span>
        </div>
      </div>
    </article>
  );
}
