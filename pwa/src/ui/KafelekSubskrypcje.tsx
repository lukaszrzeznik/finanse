import { nazwaKafelka } from '../lib/kafelki/nazwaKafelka.ts';
import type { Cykliczna } from '../lib/analiza/typy.ts';
import { sumaCyklicznych } from '../lib/analiza/sumaCyklicznych.ts';
import { kwota } from '../lib/format/kwota.ts';

const LIMIT_WIERSZY = 6;

/** Co płacisz regularnie: wykryte płatności cykliczne od największej, z sumą miesięczną i roczną. */
export function KafelekSubskrypcje({ cykliczne }: { cykliczne: Cykliczna[] }) {
  const wydatki = cykliczne.filter((c) => c.kwota < 0).sort((a, b) => a.kwota - b.kwota);
  const { miesiecznie, rocznie } = sumaCyklicznych(cykliczne);
  return (
    <article className="kafelek-kokpitu kafelek-subskrypcje">
      <div className="kafelek-naglowek"><span className="etykieta-kicker">{nazwaKafelka('subskrypcje')}</span></div>
      {wydatki.length === 0 ? (
        <p className="cichy pusto">Gdy płatność powtórzy się w 3 miesiącach, pojawi się tutaj.</p>
      ) : (
        <>
          <div className="kafelek-wartosc-kontener">
            <h3 className="kafelek-wartosc liczby">{kwota(miesiecznie)}</h3>
            <span className="odznaka-drobna">{kwota(rocznie)} rocznie</span>
          </div>
          <ul className="subskrypcje-lista">
            {wydatki.slice(0, LIMIT_WIERSZY).map((c) => (
              <li key={c.kontrahent}><span>{c.kontrahent}<small className="cichy"> · {c.dzien}. dnia</small></span><b className="liczby">{kwota(-c.kwota)}</b></li>
            ))}
          </ul>
          {wydatki.length > LIMIT_WIERSZY && <p className="cichy drobny">+ {wydatki.length - LIMIT_WIERSZY} więcej</p>}
        </>
      )}
    </article>
  );
}
