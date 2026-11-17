import type { Cykliczna } from '../lib/analiza/typy.ts';
import { dzienKrotki } from '../lib/format/dzienKrotki.ts';
import { kwota } from '../lib/format/kwota.ts';

type Props = { lista: Cykliczna[]; naglowek?: boolean };

/** Lista nadchodzących płatności; naglowek=false, gdy tytuł podaje otaczający kafelek. */
export function Nadchodzace({ lista, naglowek = true }: Props) {
  if (lista.length === 0) return null;
  return (
    <section aria-label="Nadchodzące płatności">
      {naglowek && <h3 className="dzien">Nadchodzące płatności</h3>}
      <ul className="grupa">
        {lista.map((c) => (
          <li key={c.kontrahent} className="wiersz statyczny">
            <span className="awatar" aria-hidden="true">{c.kontrahent.slice(0, 1).toUpperCase()}</span>
            <span className="opis"><b>{c.kontrahent}</b><small>{dzienKrotki(c.nastepna)} · cykliczna</small></span>
            <span className="kwota liczby">{kwota(c.kwota)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
