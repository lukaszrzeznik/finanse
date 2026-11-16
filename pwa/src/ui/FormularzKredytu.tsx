import { useState } from 'react';
import type { ParametryKredytu } from '../lib/kredyt/typy.ts';

type Props = {
  kredyt: ParametryKredytu;
  zapisz: (k: ParametryKredytu) => void;
  zamknij: () => void;
};

export function FormularzKredytu({ kredyt, zapisz, zamknij }: Props) {
  const [kapital, setKapital] = useState(String(kredyt.pozostalyKapital));
  const [oprocentowanie, setOprocentowanie] = useState(String(kredyt.oprocentowanieRoczne));
  const [rata, setRata] = useState(String(kredyt.rataMiesieczna));
  const [okres, setOkres] = useState(String(kredyt.pozostaloMiesiecy));
  const [wartosc, setWartosc] = useState(String(kredyt.wartoscNieruchomosci));

  const zatwierdz = (e: React.FormEvent) => {
    e.preventDefault();
    const nowyKapital = Number.parseFloat(kapital.replace(',', '.'));
    const noweOprocentowanie = Number.parseFloat(oprocentowanie.replace(',', '.'));
    const nowaRata = Number.parseFloat(rata.replace(',', '.'));
    const nowyOkres = Number.parseInt(okres, 10);
    const nowaWartosc = Number.parseFloat(wartosc.replace(',', '.'));

    if (
      Number.isFinite(nowyKapital) && nowyKapital > 0 &&
      Number.isFinite(noweOprocentowanie) && noweOprocentowanie > 0 &&
      Number.isFinite(nowaRata) && nowaRata > 0 &&
      Number.isFinite(nowyOkres) && nowyOkres > 0 &&
      Number.isFinite(nowaWartosc) && nowaWartosc > 0
    ) {
      zapisz({
        ...kredyt,
        pozostalyKapital: Math.round(nowyKapital),
        oprocentowanieRoczne: Math.round(noweOprocentowanie * 100) / 100,
        rataMiesieczna: Math.round(nowaRata),
        pozostaloMiesiecy: nowyOkres,
        wartoscNieruchomosci: Math.round(nowaWartosc),
      });
      zamknij();
    }
  };

  return (
    <form className="formularz" onSubmit={zatwierdz}>
      <h2>Parametry kredytu i mieszkania</h2>
      <p className="cichy">Wprowadź aktualne dane z umowy lub aplikacji bankowej.</p>

      <label className="pole-tekstowe">
        <span>Pozostały kapitał długu (PLN)</span>
        <input type="number" step="1000" value={kapital} onChange={(e) => setKapital(e.target.value)} required />
      </label>

      <label className="pole-tekstowe">
        <span>Oprocentowanie roczne (%)</span>
        <input type="number" step="0.05" value={oprocentowanie} onChange={(e) => setOprocentowanie(e.target.value)} required />
      </label>

      <label className="pole-tekstowe">
        <span>Bieżąca rata miesięczna (PLN)</span>
        <input type="number" step="10" value={rata} onChange={(e) => setRata(e.target.value)} required />
      </label>

      <label className="pole-tekstowe">
        <span>Pozostało miesięcy (np. 240 = 20 lat)</span>
        <input type="number" step="1" value={okres} onChange={(e) => setOkres(e.target.value)} required />
      </label>

      <label className="pole-tekstowe">
        <span>Szacunkowa wartość rynkowa mieszkania (PLN)</span>
        <input type="number" step="5000" value={wartosc} onChange={(e) => setWartosc(e.target.value)} required />
      </label>

      <button type="submit" className="niebezpieczny pewny">Zapisz parametry</button>
    </form>
  );
}
