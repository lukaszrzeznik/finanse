import { useState, type FormEvent } from 'react';
import { ID_GRUPY_INNE, ID_INNE, MAX_NAZWA } from '../lib/kategorie/stale.ts';
import type { DefinicjaGrupy, DefinicjaKategorii } from '../lib/kategorie/typy.ts';
import { zSzkicuKategorii } from '../lib/kategorie/zSzkicuKategorii.ts';
import { Wybor } from './Wybor.tsx';

type Props = { poczatkowa: DefinicjaKategorii | null; kategorie: DefinicjaKategorii[]; grupy: DefinicjaGrupy[]; zapisz: (k: DefinicjaKategorii) => void; usun: (() => void) | null; wroc: () => void };

export function FormularzKategorii({ poczatkowa, kategorie, grupy, zapisz, usun, wroc }: Props) {
  const [nazwa, setNazwa] = useState(poczatkowa?.nazwa ?? '');
  const [slowa, setSlowa] = useState(poczatkowa?.slowa.join(', ') ?? '');
  const [grupa, setGrupa] = useState(poczatkowa?.grupa ?? ID_GRUPY_INNE);
  const [blad, setBlad] = useState('');
  const inne = poczatkowa?.id === ID_INNE;

  function wyslij(z: FormEvent) {
    z.preventDefault();
    const wynik = zSzkicuKategorii(nazwa, inne ? '' : slowa, kategorie, poczatkowa?.id ?? null);
    if (!wynik.ok) { setBlad(wynik.blad); return; }
    zapisz({ ...wynik.kategoria, grupa });
  }

  return (
    <form className="formularz" onSubmit={wyslij} noValidate>
      <h2>{poczatkowa ? 'Edytuj kategorię' : 'Nowa kategoria'}</h2>
      <input placeholder="Nazwa" maxLength={MAX_NAZWA} value={nazwa} onChange={(e) => setNazwa(e.target.value)} aria-label="Nazwa kategorii" />
      <Wybor etykieta="Grupa kategorii" wartosc={grupa} zmien={setGrupa} opcje={grupy.map((g): [string, string] => [g.id, g.nazwa])} />
      {!inne && (
        <label className="pole-tekstowe">
          <span className="cichy">Słowa kluczowe (po przecinku). Pasują do początku wyrazu w nazwie kontrahenta lub opisie, bez względu na wielkość liter i polskie znaki.</span>
          <textarea rows={5} placeholder="np. biedronka, lidl, żabka" value={slowa} onChange={(e) => setSlowa(e.target.value)} aria-label="Słowa kluczowe" />
        </label>
      )}
      {blad && <p className="blad" role="alert">{blad}</p>}
      <button type="submit" className="glowny">Zapisz</button>
      <button type="button" className="link" onClick={wroc}>Wróć do listy</button>
      {usun && !inne && <button type="button" className="niebezpieczny" onClick={usun}>Usuń kategorię</button>}
    </form>
  );
}
