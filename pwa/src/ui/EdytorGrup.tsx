import { useState } from 'react';
import { dodajGrupe, usunGrupe, zmienNazweGrupy } from '../lib/kategorie/grupy.ts';
import { ID_GRUPY_INNE, MAX_NAZWA } from '../lib/kategorie/stale.ts';
import type { DefinicjaGrupy } from '../lib/kategorie/typy.ts';

type Props = { grupy: DefinicjaGrupy[]; zapisz: (g: DefinicjaGrupy[]) => void };

/** Grupy główne: zmiana nazwy, dodawanie i usuwanie. Usunięta grupa przenosi swoje kategorie do "Inne". */
export function EdytorGrup({ grupy, zapisz }: Props) {
  const [nowa, ustawNowa] = useState('');
  const [blad, ustawBlad] = useState('');
  const wynik = (w: ReturnType<typeof dodajGrupe>): boolean => {
    if (!w.ok) { ustawBlad(w.blad); return false; }
    ustawBlad('');
    zapisz(w.grupy);
    return true;
  };
  return (
    <section className="formularz" aria-label="Grupy kategorii">
      <h3 className="podtytul">Grupy główne</h3>
      <p className="cichy">Kategorie są podkategoriami grup. Na Starcie i w Analizie widzisz grupy, a po dotknięciu to, z czego się składają.</p>
      <ul className="sekcje-lista">
        {grupy.map((g) => (
          <li key={`${g.id}:${g.nazwa}`} className="regula-wiersz">
            <input className="pole-grupy" defaultValue={g.nazwa} maxLength={MAX_NAZWA} aria-label={`Nazwa grupy ${g.nazwa}`} disabled={g.id === ID_GRUPY_INNE}
              onBlur={(e) => { if (e.target.value.trim() !== g.nazwa && !wynik(zmienNazweGrupy(grupy, g.id, e.target.value))) e.target.value = g.nazwa; }} />
            {g.id !== ID_GRUPY_INNE && <button type="button" className="link drobny" onClick={() => zapisz(usunGrupe(grupy, g.id))} aria-label={`Usuń grupę ${g.nazwa}`}>Usuń</button>}
          </li>
        ))}
      </ul>
      <input className="pole-grupy" placeholder="Nowa grupa" maxLength={MAX_NAZWA} value={nowa} onChange={(e) => ustawNowa(e.target.value)} aria-label="Nazwa nowej grupy" />
      <button type="button" className="link" onClick={() => { if (wynik(dodajGrupe(grupy, nowa))) ustawNowa(''); }}>Dodaj grupę</button>
      {blad && <p className="blad" role="alert">{blad}</p>}
    </section>
  );
}
