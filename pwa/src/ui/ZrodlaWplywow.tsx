import { useRozwijanie } from '../hooks/useRozwijanie.ts';
import { LIMIT_PRZEPLYWOW } from '../lib/analiza/stale.ts';
import { PrzyciskRozwin } from './PrzyciskRozwin.tsx';
import { kwota } from '../lib/format/kwota.ts';
import type { ZrodloWplywu } from '../lib/analiza/zrodlaWplywow.ts';

type Props = { zrodla: ZrodloWplywu[]; etykietaOkresu: string };

/** Skąd wpływają pieniądze w wybranym okresie: nadawcy z sumą, liczbą wpływów i udziałem. */
export function ZrodlaWplywow({ zrodla, etykietaOkresu }: Props) {
  const lista = useRozwijanie(zrodla, LIMIT_PRZEPLYWOW);
  const razem = zrodla.reduce((s, z) => s + z.suma, 0);
  return (
    <section className="panel" aria-label="Skąd wpływają pieniądze">
      <div className="naglowek-sumy"><h2>Skąd wpływają pieniądze</h2>{zrodla.length > 0 && <b className="liczby plus">+{kwota(razem)}</b>}</div>
      <p className="cichy drobny">{etykietaOkresu} · bez przelewów własnych</p>
      {zrodla.length === 0 ? (
        <div className="pusty-stan"><b>Brak wpływów w tym okresie</b></div>
      ) : (
        <ul className="sekcje-lista">
          {lista.widoczne.map((z) => (
            <li key={z.klucz} className="zrodlo-wiersz">
              <span className="opis"><b>{z.nazwa}</b><small>{z.ile}× · {Math.round(z.udzial * 100)}%</small></span>
              <span className="kwota plus liczby">+{kwota(z.suma)}</span>
            </li>
          ))}
        </ul>
      )}
      <PrzyciskRozwin ukryte={lista.ukryte} rozwinieta={lista.rozwinieta} przelacz={lista.przelacz} />
    </section>
  );
}
