// Wydatki według kategorii + budżety. Odcienie z tokenów CSS (--krycie-N); klik w wiersz edytuje budżet kategorii.
import { motion } from 'motion/react';
import { opisBudzetu } from '../lib/budzety/opisBudzetu.ts';
import type { WierszBudzetu } from '../lib/budzety/typy.ts';
import { kwota } from '../lib/format/kwota.ts';
import type { IdKategorii } from '../lib/kategorie/typy.ts';
import { SPREZYNA_KRESKI } from '../lib/ruch/ustawienia.ts';
import { PasekBudzetu } from './PasekBudzetu.tsx';

type Props = { wiersze: WierszBudzetu[]; tempo: number; edytuj: (kategoria: IdKategorii | null) => void };

export function Kategorie({ wiersze, tempo, edytuj }: Props) {
  return (
    <section className="kategorie" aria-label="Wydatki według kategorii">
      <h3 className="dzien">Wydatki wg kategorii</h3>
      {wiersze.some((w) => w.udzial > 0) && (
        <div className="kreska" role="img" aria-label={wiersze.filter((w) => w.udzial > 0).map((w) => `${w.nazwa} ${Math.round(w.udzial * 100)}%`).join(', ')}>
          {wiersze.filter((w) => w.udzial > 0).map((w) => <motion.i key={w.kategoria} layout style={{ flexGrow: w.udzial }} transition={SPREZYNA_KRESKI} />)}
        </div>
      )}
      <ul className="grupa">
        {wiersze.map((w) => (
          <li key={w.kategoria}>
            <button type="button" className="wiersz" onClick={() => edytuj(w.kategoria)} aria-label={`Budżet kategorii ${w.nazwa}`}>
              <span className="kropka" aria-hidden="true" />
              <span className="opis"><b>{w.nazwa}</b><small className={w.przekroczony ? 'minus' : w.limit !== null ? 'wielolinijkowy' : undefined}>{opisBudzetu(w)}</small></span>
              <span className="kwota liczby">{kwota(-w.suma)}</span>
            </button>
            {w.wykorzystanie !== null && <PasekBudzetu wykorzystanie={w.wykorzystanie} tempo={tempo} przekroczony={w.przekroczony} />}
          </li>
        ))}
      </ul>
      <button type="button" className="link dodaj-budzet" onClick={() => edytuj(null)}>+ Ustaw budżet</button>
    </section>
  );
}
