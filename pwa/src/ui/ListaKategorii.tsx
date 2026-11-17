import { useState } from 'react';
import { liczbaSlow } from '../lib/format/liczbaSlow.ts';
import type { DefinicjaGrupy, DefinicjaKategorii, IdKategorii } from '../lib/kategorie/typy.ts';
import { ID_INNE, NAZWA_GRUPY_INNE } from '../lib/kategorie/stale.ts';

type Props = { kategorie: DefinicjaKategorii[]; grupy: DefinicjaGrupy[]; edytuj: (id: IdKategorii | null) => void; przesun: (id: IdKategorii, kierunek: -1 | 1) => void; przywroc: () => void };

export function ListaKategorii({ kategorie, grupy, edytuj, przesun, przywroc }: Props) {
  const [pewny, setPewny] = useState(false);
  const ruchome = kategorie.filter((k) => k.id !== ID_INNE);
  return (
    <div className="formularz">
      <h2>Kategorie</h2>
      <p className="cichy">Kolejność to priorytet: transakcja trafia do pierwszej kategorii, której słowo pasuje. Poprawka przy transakcji ma pierwszeństwo.</p>
      <ul className="grupa lista-kategorii">
        {kategorie.map((k) => {
          const i = ruchome.findIndex((x) => x.id === k.id);
          return (
            <li key={k.id} className="wiersz kategoria-edycja">
              <button type="button" className="opis-przycisk" onClick={() => edytuj(k.id)}>
                <span className="opis"><b>{k.nazwa}</b><small>{k.id === ID_INNE ? 'Reszta transakcji' : liczbaSlow(k.slowa.length)} · {grupy.find((g) => g.id === k.grupa)?.nazwa ?? NAZWA_GRUPY_INNE}</small></span>
              </button>
              {i >= 0 && (
                <span className="strzalki">
                  <button type="button" aria-label={`${k.nazwa}: wyżej`} disabled={i === 0} onClick={() => przesun(k.id, -1)}>↑</button>
                  <button type="button" aria-label={`${k.nazwa}: niżej`} disabled={i === ruchome.length - 1} onClick={() => przesun(k.id, 1)}>↓</button>
                </span>
              )}
            </li>
          );
        })}
      </ul>
      <button type="button" className="glowny" onClick={() => edytuj(null)}>Dodaj kategorię</button>
      <button type="button" className={pewny ? 'niebezpieczny pewny' : 'niebezpieczny'} onClick={() => { if (pewny) { przywroc(); setPewny(false); } else setPewny(true); }}>{pewny ? 'Na pewno? Usunie Twoje zmiany' : 'Przywróć kategorie domyślne'}</button>
    </div>
  );
}
