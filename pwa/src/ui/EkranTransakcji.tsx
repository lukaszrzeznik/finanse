import { useState } from 'react';
import type { Konto, Transakcja } from '../lib/dane/typy.ts';
import type { DefinicjaKategorii, Regula } from '../lib/kategorie/typy.ts';
import { filtrujTransakcje } from '../lib/transakcje/filtrujTransakcje.ts';
import type { RodzajFiltra } from '../lib/transakcje/typy.ts';
import { Lista } from './Lista.tsx';

type Props = { lista: Transakcja[]; konta: Konto[]; kategorie: DefinicjaKategorii[]; reguly: Regula[]; otworz: (t: Transakcja) => void; kategoria: string; zmienKategorie: (id: string) => void };
export function EkranTransakcji({ lista, konta, kategorie, reguly, otworz, kategoria, zmienKategorie }: Props) {
 const [szukaj, ustawSzukaj] = useState('');
 const [rodzaj, ustawRodzaj] = useState<RodzajFiltra>('');
 const [konto, ustawKonto] = useState('');
 const wynik = filtrujTransakcje(lista, konta, kategorie, reguly, { szukaj, rodzaj, konto, kategoria });
 const wyczysc = () => { ustawSzukaj(''); ustawRodzaj(''); ustawKonto(''); zmienKategorie(''); };
 return <>
   <div className="filtry-transakcji">
     <label className="wyszukiwarka"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/></svg><input type="search" aria-label="Szukaj transakcji" placeholder="Sklep, opis lub kwota" value={szukaj} onChange={e=>ustawSzukaj(e.target.value)} /></label>
     <div className="filtry-wybor"><select aria-label="Rodzaj transakcji" value={rodzaj} onChange={e=>ustawRodzaj(e.target.value as RodzajFiltra)}><option value="">Wszystkie rodzaje</option><option value="wydatki">Wydatki</option><option value="wplywy">Wpływy</option><option value="transfery">Przelewy własne</option></select>
       <select aria-label="Konto transakcji" value={konto} onChange={e=>ustawKonto(e.target.value)}><option value="">Wszystkie konta</option>{konta.map(k=><option key={k.uid} value={k.uid}>{k.nazwa}</option>)}</select>
       <select aria-label="Filtr kategorii" value={kategoria} onChange={e=>zmienKategorie(e.target.value)}><option value="">Wszystkie kategorie</option>{kategorie.map(k=><option key={k.id} value={k.id}>{k.nazwa}</option>)}</select>
     </div>
     <div className="wyniki-filtrow"><span className="cichy" role="status">Liczba transakcji: {wynik.length}</span>{(szukaj || rodzaj || konto || kategoria) && <button className="link" type="button" onClick={wyczysc}>Wyczyść filtry</button>}</div>
   </div>
   {wynik.length ? <Lista lista={wynik} konta={konta} otworz={otworz}/> : <div className="pusty-stan"><b>Brak pasujących transakcji</b><small>Zmień miesiąc lub wyczyść filtry wyszukiwania.</small><button className="link" onClick={wyczysc}>Wyczyść filtry</button></div>}
 </>;
}
