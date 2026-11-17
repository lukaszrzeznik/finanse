import { kwota } from '../lib/format/kwota.ts';
import { nazwaKafelka } from '../lib/kafelki/nazwaKafelka.ts';
import { grupujKategorie } from '../lib/kategorie/grupujKategorie.ts';
import type { IdKategorii, WierszKategorii } from '../lib/kategorie/typy.ts';
import { KolowyWykres } from './KolowyWykres.tsx';

const LICZBA_KOLOROW = 8;

type Props = { wiersze: WierszKategorii[]; otworz: (kategoria: IdKategorii) => void };

/** Wydatki miesiąca według kategorii: wykres kołowy i lista; dotknięcie wiersza otwiera transakcje tej kategorii. */
export function KafelekKategorie({ wiersze, otworz }: Props) {
  const grupy = grupujKategorie(wiersze);
  const razem = wiersze.reduce((s, w) => s + w.suma, 0);
  return (
    <article className="kafelek-kokpitu kafelek-kategorie">
      <div className="kafelek-naglowek"><span className="etykieta-kicker">{nazwaKafelka('kategorie')}</span></div>
      {grupy.length === 0 ? (
        <p className="cichy pusto">Brak wydatków w tym miesiącu.</p>
      ) : (
        <div className="kategorie-uklad">
          <KolowyWykres wiersze={grupy} razem={razem} />
          <ul className="kategorie-legenda">
            {grupy.map((g, i) => {
              const tresc = (
                <>
                  <span className={`kropka-kategorii kat-${(i % LICZBA_KOLOROW) + 1}`} aria-hidden="true" />
                  <span className="kategoria-nazwa">{g.nazwa}</span>
                  <span className="kategoria-kwota liczby">{kwota(g.suma)}</span>
                  <small className="cichy kategoria-procent">{Math.round(g.udzial * 100)}%</small>
                </>
              );
              const { kategoria } = g;
              return (
                <li key={g.klucz}>
                  {kategoria === null
                    ? <div className="kategoria-wiersz">{tresc}</div>
                    : <button type="button" className="kategoria-wiersz" onClick={() => otworz(kategoria)} aria-label={`Transakcje: ${g.nazwa}`}>{tresc}</button>}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </article>
  );
}
