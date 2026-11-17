import { nazwaKafelka } from '../lib/kafelki/nazwaKafelka.ts';
import { kwota } from '../lib/format/kwota.ts';
import type { ProfilB2B, WynikPodatkowB2B } from '../lib/executive/typy.ts';

type Props = {
  wynik: WynikPodatkowB2B;
  profil: ProfilB2B;
  zmienProfil?: (nowy: ProfilB2B) => void;
};

export function KartaPodatkiB2B({ wynik, profil, zmienProfil }: Props) {
  return (
    <article className="kafelek-kokpitu kafelek-podatki">
      <div className="kafelek-naglowek">
        <span className="etykieta-kicker">{nazwaKafelka('podatki')}</span>
        <span className="odznaka-drobna">
          Za <b>{wynik.dniDoPrzelewuPodatkowego} dni</b> przelew do US/ZUS
        </span>
      </div>

      <div className="podatki-podzial-dwa">
        <div className="kafelek-sub-blok zielony">
          <small className="cichy">Szacowane środki po podatkach</small>
          <strong className="plus liczby">{kwota(wynik.prawdziweCzystePieniadze)}</strong>
          <span className="drobny-opis">Szacunek wg wybranej formy opodatkowania, nie porada podatkowa</span>
        </div>

        <div className="kafelek-sub-blok czerwony">
          <small className="cichy">Szacowany bufor (VAT + PIT + ZUS)</small>
          <strong className="minus liczby">{kwota(wynik.calkowityBuforSkarbowki)}</strong>
          <span className="drobny-opis">
            VAT: {kwota(wynik.kwotaVat)} · Podatek: {kwota(wynik.podatekDochodowy)} · ZUS: {kwota(wynik.zus)}
          </span>
        </div>
      </div>

      <div className="kafelek-stopka-wiersz">
        <span className="cichy">
          Forma: <b>{profil.formaOpodatkowania === 'ryczalt_12' ? 'Ryczałt 12%' : profil.formaOpodatkowania === 'liniowy_19' ? 'Liniowy 19%' : 'Ryczałt 8.5%'}</b> + VAT {profil.stawkaVat}%
        </span>
        {zmienProfil && (
          <button
            type="button"
            className="link drobny"
            onClick={() => {
              const kolejna =
                profil.formaOpodatkowania === 'ryczalt_12'
                  ? 'liniowy_19'
                  : profil.formaOpodatkowania === 'liniowy_19'
                  ? 'ryczalt_8_5'
                  : 'ryczalt_12';
              zmienProfil({ ...profil, formaOpodatkowania: kolejna });
            }}
          >
            Zmień formę opodatkowania ›
          </button>
        )}
      </div>
    </article>
  );
}
