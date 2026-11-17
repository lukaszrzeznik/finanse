import { kwota } from '../lib/format/kwota.ts';

type Props = { wplyw: number; ustaw: (kwota: number) => void; presety: number[] };

/** Wpływ rytuału: szybkie kwoty (z danych) i pole na dowolną kwotę. */
export function WyborWplywu({ wplyw, ustaw, presety }: Props) {
  return (
    <div className="sekcja-wplywu">
      <label className="etykieta-pola">Wpływ na konto (przychód po podatkach):</label>
      <div className="presety-wplywu">
        {presety.map((kw) => (
          <button key={kw} type="button" className={`preset-wplyw ${wplyw === kw ? 'aktywny' : ''}`} onClick={() => ustaw(kw)}>
            {kwota(kw)}
          </button>
        ))}
      </div>
      <div className="wplyw-reczny">
        <input type="number" step="1000" value={wplyw || ''} onChange={(e) => ustaw(Number.parseFloat(e.target.value) || 0)} placeholder="Wpisz inną kwotę" />
        <span className="waluta">PLN</span>
      </div>
    </div>
  );
}
