import { kwota } from '../lib/format/kwota.ts';
import type { Komunikat, RuchKategorii } from '../lib/okres/typy.ts';

type Props = { rozjazdy: Komunikat[]; ruchy: RuchKategorii[] };

/** Rozjazdy i największe ruchy kategorii; gdy nic się nie wyróżnia, jedno krótkie zdanie. */
export function CoSieZmienilo({ rozjazdy, ruchy }: Props) {
  const pusto = rozjazdy.length === 0 && ruchy.length === 0;
  return (
    <section className="panel co-sie-zmienilo" aria-label="Co się zmieniło">
      <h2>Co się zmieniło</h2>
      {pusto && <p className="cichy">Nic się nie wyróżnia: wydatki mieszczą się w Twojej normie.</p>}
      {rozjazdy.map((r) => <p key={r.tekst} className={`werdykt ${r.ton}`}>{r.tekst}</p>)}
      {ruchy.length > 0 && (
        <ul className="ruchy-kategorii">
          {ruchy.map((r) => (
            <li key={r.nazwa}>
              <span>{r.nazwa}</span>
              <b className={`liczby ${r.roznica > 0 ? 'minus' : 'plus'}`}>{r.roznica > 0 ? '+' : '−'}{kwota(Math.abs(r.roznica))}</b>
              <small className="cichy">{r.procent === null ? 'nowa' : `${r.procent > 0 ? '+' : ''}${r.procent.toLocaleString('pl-PL')}%`}</small>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
