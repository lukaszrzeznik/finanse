import { useMemo, useState } from 'react';
import { obliczArbitraz } from '../lib/executive/obliczArbitraz.ts';

type Props = {
  oprocentowanieKredytu: number;
};

export function ArbitrazKredytInwestycje({ oprocentowanieKredytu }: Props) {
  const [oczekiwanaGielda, setOczekiwanaGielda] = useState<number>(8.5);

  const arbitraz = useMemo(
    () => obliczArbitraz(oprocentowanieKredytu, oczekiwanaGielda),
    [oprocentowanieKredytu, oczekiwanaGielda],
  );

  return (
    <section className="karta-modul arbitraz-sekcja">
      <div className="naglowek-sekcji">
        <div>
          <span className="etykieta-kicker ogien">⚖️ Kompas Arbitrażu · Nadpłata vs Rynek</span>
          <h3>Gdzie każda złotówka rośnie szybciej?</h3>
        </div>
        <span className="odznaka-drobna">
          Podatek Belki: <b>19%</b>
        </span>
      </div>

      <div className="arbitraz-porownanie">
        <div className={`arbitraz-kafel ${arbitraz.rekomendacja === 'nadplacaj_kredyt' ? 'zwyciezca' : ''}`}>
          <div className="arbitraz-naglowek-karty">
            <span className="tag-strategii">🏠 Nadpłata Kredytu</span>
            {arbitraz.rekomendacja === 'nadplacaj_kredyt' && <span className="odznaka-sukces">REKOMENDACJA</span>}
          </div>
          <div className="arbitraz-procent plus liczby">{arbitraz.oprocentowanieKredytu}%</div>
          <span className="cichy drobny">Gwarantowany zwrot netto rocznie (0% podatku Belki)</span>
          <div className="arbitraz-ekwiwalent">
            Odpowiednik na giełdzie: <b className="plus liczby">{arbitraz.ekwiwalentGieldowyBrutto}% brutto</b>
          </div>
        </div>

        <div className={`arbitraz-kafel ${arbitraz.rekomendacja === 'inwestuj_rynek' ? 'zwyciezca' : ''}`}>
          <div className="arbitraz-naglowek-karty">
            <span className="tag-strategii">📈 Rynek Akcji / ETF</span>
            {arbitraz.rekomendacja === 'inwestuj_rynek' && <span className="odznaka-sukces">REKOMENDACJA</span>}
          </div>
          <div className="arbitraz-procent liczby">{arbitraz.realnaStopaETFPoBelce}%</div>
          <span className="cichy drobny">Realny zwrot netto po 19% podatku Belki (założenie: {oczekiwanaGielda}% brutto)</span>
          <div className="arbitraz-suwak-kontener">
            <label className="drobny-opis">Testuj inną stopę giełdy: <b>{oczekiwanaGielda}%</b></label>
            <input
              type="range"
              min="5"
              max="15"
              step="0.5"
              value={oczekiwanaGielda}
              onChange={(e) => setOczekiwanaGielda(Number.parseFloat(e.target.value))}
            />
          </div>
        </div>
      </div>

      <div className="arbitraz-podsumowanie-banner">
        <p className="uzasadnienie-tekst">{arbitraz.uzasadnienie}</p>
      </div>
    </section>
  );
}
