import { useMemo, useState } from 'react';
import { kwota } from '../lib/format/kwota.ts';
import { obliczRytual } from '../lib/alokacja/obliczRytual.ts';
import { wplywyPrzyciskow } from '../lib/alokacja/wplywyPrzyciskow.ts';
import { useUstawienia } from '../hooks/useUstawienia.ts';
import type { ParametryKredytu } from '../lib/kredyt/typy.ts';

type Props = {
  kredyt?: ParametryKredytu;
  /** Proponowany wpływ i koszty stałe z danych bieżącego miesiąca (0 = brak danych). */
  wplywStart: number;
  kosztyStart: number;
  zamknij?: () => void;
};

export function RytualWyplaty({ kredyt, wplywStart, kosztyStart, zamknij }: Props) {
  const { ustawienia, zmien } = useUstawienia();
  const presety = wplywyPrzyciskow(wplywStart);
  const [wplyw, setWplyw] = useState<number>(Math.round(wplywStart));
  const [kosztyBazy, setKosztyBazy] = useState<number>(Math.round(kosztyStart));
  const [procentNadplaty, setProcentNadplaty] = useState<number>(ustawienia.podzialRytualu.nadplata);
  const [procentInwestycji, setProcentInwestycji] = useState<number>(ustawienia.podzialRytualu.inwestycje);
  const [zapisanoKomunikat, setZapisanoKomunikat] = useState<boolean>(false);

  const wynik = useMemo(
    () => obliczRytual(wplyw, kosztyBazy, procentNadplaty, procentInwestycji, kredyt),
    [wplyw, kosztyBazy, procentNadplaty, procentInwestycji, kredyt],
  );

  const zatwierdzAlokacje = () => {
    const dzis = new Date();
    const miesiac = dzis.toISOString().slice(0, 7);
    zmien({ podzialRytualu: { nadplata: procentNadplaty, inwestycje: procentInwestycji }, rytual: {
      dataZatwierdzenia: dzis.toISOString(),
      miesiac,
      wplyw: wynik.wplyw,
      nadplataKredytu: wynik.nadplataKredytu,
      inwestycjePoduszka: wynik.inwestycjePoduszka,
      portfelWolny: wynik.portfelWolny,
    } });
    setZapisanoKomunikat(true);
    setTimeout(() => {
      setZapisanoKomunikat(false);
      zamknij?.();
    }, 1500);
  };

  return (
    <div className="rytual-kontener">
      <div className="rytual-naglowek">
        <div>
          <span className="etykieta-kicker ogien">Executive Machine</span>
          <h3>Rytuał Wypłaty · Podział Nadwyżki</h3>
          <p className="cichy">
            Brak mikro-budżetów. Jeden decydujący ruch po wpłynięciu faktury B2B.
          </p>
        </div>
        {zamknij && (
          <button type="button" className="zamknij-przycisk" onClick={zamknij}>
            ✕
          </button>
        )}
      </div>

      <div className="sekcja-wplywu">
        <label className="etykieta-pola">Wpływ na konto (przychód po podatkach):</label>
        <div className="presety-wplywu">
          {presety.map((kw) => (
            <button
              key={kw}
              type="button"
              className={`preset-wplyw ${wplyw === kw ? 'aktywny' : ''}`}
              onClick={() => setWplyw(kw)}
            >
              {kwota(kw)}
            </button>
          ))}
        </div>
        <div className="wplyw-reczny">
          <input
            type="number"
            step="1000"
            value={wplyw || ''}
            onChange={(e) => setWplyw(Number.parseFloat(e.target.value) || 0)}
            placeholder="Wpisz inną kwotę"
          />
          <span className="waluta">PLN</span>
        </div>
      </div>

      <div className="sekcja-kosztow-bazy">
        <div className="koszt-pasek">
          <span>Koszty stałe życia & firmy (rata bazowa, rachunki, jedzenie):</span>
          <div className="koszt-edytor">
            <input
              type="number"
              step="500"
              value={kosztyBazy || ''}
              onChange={(e) => setKosztyBazy(Number.parseFloat(e.target.value) || 0)}
            />
            <span>PLN</span>
          </div>
        </div>
        <div className="nadwyzka-banner">
          <span>Czysta nadwyżka kapitałowa do podziału:</span>
          <strong className="plus liczby">{kwota(wynik.nadwyzka)}</strong>
        </div>
      </div>

      <div className="suwaki-alokacji">
        <div className="suwak-blok">
          <div className="suwak-info">
            <span className="filary-tag ogien">🛡️ 1. Nadpłata Kredytu ({procentNadplaty}%)</span>
            <b className="plus liczby">{kwota(wynik.nadplataKredytu)}</b>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            step="5"
            value={procentNadplaty}
            onChange={(e) => {
              const val = Number.parseInt(e.target.value, 10);
              setProcentNadplaty(val);
              if (val + procentInwestycji > 100) {
                setProcentInwestycji(100 - val);
              }
            }}
          />
          {wynik.zaoszczedzoneOdsetki > 0 && (
            <small className="zysk-podglad">
              Zaoszczędzone odsetki: <b className="plus">{kwota(wynik.zaoszczedzoneOdsetki)}</b> · Czas: <b className="plus">{wynik.zaoszczedzonyCzasTekst}</b>
            </small>
          )}
        </div>

        <div className="suwak-blok">
          <div className="suwak-info">
            <span className="filary-tag inwestycje">📈 2. Inwestycje / Poduszka ({procentInwestycji}%)</span>
            <b className="plus liczby">{kwota(wynik.inwestycjePoduszka)}</b>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            step="5"
            value={procentInwestycji}
            onChange={(e) => {
              const val = Number.parseInt(e.target.value, 10);
              setProcentInwestycji(val);
              if (val + procentNadplaty > 100) {
                setProcentNadplaty(100 - val);
              }
            }}
          />
        </div>

        <div className="suwak-blok wolny">
          <div className="suwak-info">
            <span className="filary-tag wolny">🍾 3. Portfel wolny / Guilt-Free ({Math.max(0, 100 - procentNadplaty - procentInwestycji)}%)</span>
            <b className="liczby">{kwota(wynik.portfelWolny)}</b>
          </div>
          <p className="cichy">Zero wyrzutów sumienia. Na dowolne zachcianki, wyjazdy i pasje.</p>
        </div>
      </div>

      <div className="akcje-rytualu">
        <button
          type="button"
          className="glowny-akcent-przycisk"
          onClick={zatwierdzAlokacje}
          disabled={wynik.nadwyzka <= 0}
        >
          {zapisanoKomunikat ? '✓ Alokacja zatwierdzona!' : '⚡ Zatwierdź i Wykonaj Alokację'}
        </button>
      </div>
    </div>
  );
}
