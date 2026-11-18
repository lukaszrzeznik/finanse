import { useRozwijanie } from '../hooks/useRozwijanie.ts';
import { LIMIT_PRZEPLYWOW } from '../lib/analiza/stale.ts';
import { PrzyciskRozwin } from './PrzyciskRozwin.tsx';
import { kwota } from '../lib/format/kwota.ts';
import type { OdbiorcaWydatku } from '../lib/analiza/odbiorcyWydatkow.ts';

type Props = { odbiorcy: OdbiorcaWydatku[]; etykietaOkresu: string };

/** Dokąd płyną pieniądze w wybranym okresie: top 10 odbiorców z sumą, liczbą operacji i udziałem w wydatkach. */
export function OdbiorcyWydatkow({ odbiorcy, etykietaOkresu }: Props) {
  const lista = useRozwijanie(odbiorcy, LIMIT_PRZEPLYWOW);
  const razemTop = odbiorcy.reduce((s, o) => s + o.suma, 0);
  return (
    <section className="panel" aria-label="Dokąd płyną pieniądze">
      <div className="naglowek-sumy"><h2>Dokąd płyną pieniądze</h2>{odbiorcy.length > 0 && <b className="liczby minus">-{kwota(razemTop)}</b>}</div>
      <p className="cichy drobny">{etykietaOkresu}{odbiorcy.length > 0 ? ` · top ${odbiorcy.length}` : ''} · bez przelewów własnych</p>
      {odbiorcy.length === 0 ? (
        <div className="pusty-stan"><b>Brak wydatków w tym okresie</b></div>
      ) : (
        <ul className="sekcje-lista">
          {lista.widoczne.map((o, idx) => (
            <li key={o.klucz} className="zrodlo-wiersz">
              <span className="opis">
                <b>{idx + 1}. {o.nazwa}</b>
                <small>{o.ile}× · {Math.round(o.udzial * 100)}% wydatków</small>
              </span>
              <span className="kwota minus liczby">-{kwota(o.suma)}</span>
            </li>
          ))}
        </ul>
      )}
      <PrzyciskRozwin ukryte={lista.ukryte} rozwinieta={lista.rozwinieta} przelacz={lista.przelacz} />
    </section>
  );
}
