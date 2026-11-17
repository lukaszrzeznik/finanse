import { nazwaKafelka } from '../lib/kafelki/nazwaKafelka.ts';
import type { WierszBudzetu } from '../lib/budzety/typy.ts';
import { opisBudzetu } from '../lib/budzety/opisBudzetu.ts';
import { kwota } from '../lib/format/kwota.ts';
import type { IdKategorii } from '../lib/kategorie/typy.ts';
import { PasekBudzetu } from './PasekBudzetu.tsx';

type Props = { wiersze: WierszBudzetu[]; tempo: number; edytuj: (kategoria: IdKategorii | null) => void };

/** Koperty: tylko kategorie z limitem, każda z paskiem wykorzystania. Dotknięcie wiersza edytuje limit. */
export function KafelekKoperty({ wiersze, tempo, edytuj }: Props) {
  const koperty = wiersze.filter((w) => w.limit !== null);
  return (
    <article className="kafelek-kokpitu kafelek-koperty">
      <div className="kafelek-naglowek">
        <span className="etykieta-kicker">{nazwaKafelka('koperty')}</span>
        <button type="button" className="link drobny" onClick={() => edytuj(null)}>+ Limit</button>
      </div>
      {koperty.length === 0 ? (
        <p className="cichy pusto">Ustaw limit dla kategorii, np. jedzenie na mieście, a zobaczysz tu ile zostało.</p>
      ) : (
        <ul className="koperty-lista">
          {koperty.map((w) => (
            <li key={w.kategoria}>
              <button type="button" className="koperta" onClick={() => edytuj(w.kategoria)} aria-label={`Limit kategorii ${w.nazwa}`}>
                <span className="opis"><b>{w.nazwa}</b><small className={w.przekroczony ? 'minus' : 'cichy'}>{opisBudzetu(w)}</small></span>
                <span className="kwota liczby">{kwota(w.suma)} <small className="cichy">/ {kwota(w.limit ?? 0)}</small></span>
              </button>
              {w.wykorzystanie !== null && <PasekBudzetu wykorzystanie={w.wykorzystanie} tempo={tempo} przekroczony={w.przekroczony} />}
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
