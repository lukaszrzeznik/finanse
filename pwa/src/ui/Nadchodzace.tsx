import type { Cykliczna } from '../lib/analiza/typy.ts';
import { dzienKrotki } from '../lib/format/dzienKrotki.ts';
import { kwota } from '../lib/format/kwota.ts';

export function Nadchodzace({ lista }: { lista: Cykliczna[] }) {
  if (lista.length === 0) return null;
  return (
    <section aria-label="Nadchodzące płatności">
      <h3 className="dzien">Nadchodzące płatności</h3>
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
