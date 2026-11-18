import { kafelekKategorii } from '../lib/kategorie/kafelekKategorii.ts';
import type { Transakcja } from '../lib/dane/typy.ts';
import { liczTransakcjeReguly } from '../lib/kategorie/liczTransakcjeReguly.ts';
import type { DefinicjaKategorii, Regula } from '../lib/kategorie/typy.ts';
import { Wybor } from './Wybor.tsx';

type Props = {
  reguly: Regula[];
  kategorie: DefinicjaKategorii[];
  transakcje: Transakcja[];
  zmien: (kontrahent: string, kategoria: string) => void;
  usun: (kontrahent: string) => void;
};

/** Nauczone reguły "kontrahent → kategoria": widać, co aplikacja zapamiętała, ile transakcji obejmuje i można to cofnąć. */
export function ListaRegulKategorii({ reguly, kategorie, transakcje, zmien, usun }: Props) {
  return (
    <section className="reguly-kategorii" aria-label="Zapamiętane reguły kategorii">
      <h3 className="podtytul">Zapamiętane reguły</h3>
      {reguly.length === 0 ? (
        <p className="cichy">Zmień kategorię w szczegółach transakcji, a aplikacja zapamięta kontrahenta i zastosuje to też do poprzednich wydatków.</p>
      ) : (
        <ul className="sekcje-lista">
          {reguly.map((r) => {
            const ile = liczTransakcjeReguly(transakcje, r);
            return (
              <li key={r.kontrahent} className="regula-wiersz">
                <span className="opis"><b>{r.kontrahent}</b><small className="cichy">{ile} {ile === 1 ? 'transakcja' : 'transakcji'}</small></span>
                <Wybor etykieta={`Kategoria dla ${r.kontrahent}`} wartosc={r.kategoria} zmien={(id) => zmien(r.kontrahent, id)} opcje={kategorie.map((k): [string, string] => [k.id, k.nazwa])} kafelek={kafelekKategorii(kategorie)} />
                <button type="button" className="link drobny" onClick={() => usun(r.kontrahent)} aria-label={`Usuń regułę ${r.kontrahent}`}>Usuń</button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
