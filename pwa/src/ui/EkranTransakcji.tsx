import { useState } from 'react';
import type { Konto, Transakcja } from '../lib/dane/typy.ts';
import type { DefinicjaKategorii, Regula } from '../lib/kategorie/typy.ts';
import { filtrujTransakcje } from '../lib/transakcje/filtrujTransakcje.ts';
import type { RodzajFiltra } from '../lib/transakcje/typy.ts';
import { Wybor } from './Wybor.tsx';
import { Lista } from './Lista.tsx';

type Props = {
  lista: Transakcja[];
  konta: Konto[];
  kategorie: DefinicjaKategorii[];
  reguly: Regula[];
  otworz: (t: Transakcja) => void;
  kategoria: string;
  zmienKategorie: (id: string) => void;
  dodajGotowke?: () => void;
};

export function EkranTransakcji({
  lista,
  konta,
  kategorie,
  reguly,
  otworz,
  kategoria,
  zmienKategorie,
  dodajGotowke,
}: Props) {
  const [szukaj, ustawSzukaj] = useState('');
  const [rodzaj, ustawRodzaj] = useState<RodzajFiltra>('');
  const [konto, ustawKonto] = useState('');
  const wynik = filtrujTransakcje(lista, konta, kategorie, reguly, { szukaj, rodzaj, konto, kategoria });
  const wyczysc = () => {
    ustawSzukaj('');
    ustawRodzaj('');
    ustawKonto('');
    zmienKategorie('');
  };

  return (
    <>
      <div className="filtry-transakcji">
        <label className="wyszukiwarka">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
            <circle cx="10" cy="10" r="6" />
            <path d="m15 15 5 5" />
          </svg>
          <input
            type="search"
            aria-label="Szukaj transakcji"
            placeholder="Sklep, opis lub kwota"
            value={szukaj}
            onChange={(e) => ustawSzukaj(e.target.value)}
          />
        </label>
        <div className="filtry-wybor">
          <Wybor
            etykieta="Rodzaj transakcji"
            wartosc={rodzaj}
            zmien={ustawRodzaj}
            opcje={[
              ['', 'Wszystkie rodzaje'],
              ['wydatki', 'Wydatki'],
              ['wplywy', 'Wpływy'],
              ['transfery', 'Przelewy własne'],
            ]}
          />
          <Wybor
            etykieta="Konto transakcji"
            wartosc={konto}
            zmien={ustawKonto}
            opcje={[['', 'Wszystkie konta'], ...konta.map((k): [string, string] => [k.uid, k.nazwa])]}
          />
          <Wybor
            etykieta="Filtr kategorii"
            wartosc={kategoria}
            zmien={zmienKategorie}
            opcje={[['', 'Wszystkie kategorie'], ...kategorie.map((k): [string, string] => [k.id, k.nazwa])]}
          />
        </div>
        <div className="wyniki-filtrow">
          <span className="cichy" role="status">Liczba transakcji: {wynik.length}</span>
          <div className="akcje-filtrow">
            {(szukaj || rodzaj || konto || kategoria) && (
              <button className="link" type="button" onClick={wyczysc}>Wyczyść filtry</button>
            )}
            {dodajGotowke && (
              <button className="link drobny" type="button" onClick={dodajGotowke}>+ Wpis ręczny</button>
            )}
          </div>
        </div>
      </div>
      {wynik.length ? (
        <Lista lista={wynik} konta={konta} otworz={otworz} />
      ) : (
        <div className="pusty-stan">
          <b>Brak pasujących transakcji</b>
          <small>Zmień miesiąc lub wyczyść filtry wyszukiwania.</small>
          <button className="link" onClick={wyczysc}>Wyczyść filtry</button>
        </div>
      )}
    </>
  );
}
