import { kwota } from '../lib/format/kwota.ts';
import type { ZrodloWplywu } from '../lib/analiza/zrodlaWplywow.ts';

type Props = { zrodla: ZrodloWplywu[]; etykietaOkresu: string };

/** Skąd wpływają pieniądze w wybranym okresie: nadawcy z sumą, liczbą wpływów i udziałem. */
export function ZrodlaWplywow({ zrodla, etykietaOkresu }: Props) {
  const razem = zrodla.reduce((s, z) => s + z.suma, 0);
  return (
    <section className="panel" aria-label="Skąd wpływają pieniądze">
      <h2>Skąd wpływają pieniądze</h2>
      <p className="cichy">{etykietaOkresu}{zrodla.length > 0 ? ` · razem ${kwota(razem)}` : ''}. Bez przelewów między własnymi kontami.</p>
      {zrodla.length === 0 ? (
        <div className="pusty-stan"><b>Brak wpływów w tym okresie</b></div>
      ) : (
        <ul className="sekcje-lista">
          {zrodla.map((z) => (
            <li key={z.klucz} className="zrodlo-wiersz">
              <span className="opis"><b>{z.nazwa}</b><small>{z.ile}× · {Math.round(z.udzial * 100)}%</small></span>
              <span className="kwota plus liczby">+{kwota(z.suma)}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
