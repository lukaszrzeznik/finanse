import { useState, type FormEvent } from 'react';
import { useUstawienia } from '../hooks/useUstawienia.ts';
import { parsujKwote } from '../lib/gotowka/parsujKwote.ts';
import type { PozycjaMajatku } from '../lib/kapital/typy.ts';
import { kwota } from '../lib/format/kwota.ts';

export function PortfelMajatku(){
 const {ustawienia,zmien}=useUstawienia(); const p=ustawienia.kapital;
 const [nazwa,ustawNazwe]=useState(''); const [wartosc,ustawWartosc]=useState(''); const [rodzaj,ustawRodzaj]=useState<PozycjaMajatku['rodzaj']>('inwestycje'); const [edycja,ustawEdycje]=useState<string|null>(null); const [blad,ustawBlad]=useState('');const [potwierdzUsuniecie,ustawPotwierdzenie]=useState(false);
 const zapisz=(e:FormEvent)=>{e.preventDefault();const n=parsujKwote(wartosc);if(n===null||n<0||n>1e12||!nazwa.trim()){ustawBlad('Podaj nazwę i poprawną wartość w złotych.');return;}if(!edycja&&p.pozycje.length>=100){ustawBlad('Możesz zapisać do 100 pozycji.');return;}const nowa:PozycjaMajatku={id:edycja??crypto.randomUUID(),nazwa:nazwa.trim(),rodzaj,wartosc:n};zmien({kapital:{...p,pozycje:[...p.pozycje.filter(x=>x.id!==nowa.id),nowa]}});ustawNazwe('');ustawWartosc('');ustawEdycje(null);ustawBlad('');};
 return <section className="panel"><h2>Aktywa i zobowiązania poza kontami</h2><p className="cichy">Wartości ręczne w PLN. Dodaj tylko to, czego nie ma już w saldach kont, aby uniknąć podwójnego liczenia.</p>
 {p.pozycje.length>0&&<ul className="grupa pozycje-majatku">{p.pozycje.map(x=><li key={x.id}><button className="wiersz" onClick={()=>{ustawEdycje(x.id);ustawNazwe(x.nazwa);ustawWartosc(String(x.wartosc));ustawRodzaj(x.rodzaj);ustawPotwierdzenie(false);}}><span className="opis"><b>{x.nazwa}</b><small>{x.rodzaj==='dlug'?'Zobowiązanie':x.rodzaj==='inwestycje'?'Inwestycja':'Inne aktywo'} · zmień wycenę</small></span><span className="liczby kwota">{x.rodzaj==='dlug'?'−':''}{kwota(x.wartosc)}</span></button></li>)}</ul>}
 <details className="szczegoly-wpisu" open={edycja!==null?true:undefined}><summary>{edycja?'Zmień pozycję':'Dodaj aktywo lub zobowiązanie'}</summary><form className="formularz" onSubmit={zapisz}>
 <select aria-label="Rodzaj pozycji majątku" value={rodzaj} onChange={e=>ustawRodzaj(e.target.value as PozycjaMajatku['rodzaj'])}><option value="inwestycje">Inwestycje</option><option value="aktywo">Inne aktywo</option><option value="dlug">Zobowiązanie</option></select>
 <div className="szybkie-opcje">{['Portfel inwestycyjny','Nieruchomość','Kredyt'].map(n=><button key={n} type="button" onClick={()=>{ustawNazwe(n);ustawRodzaj(n==='Kredyt'?'dlug':n==='Nieruchomość'?'aktywo':'inwestycje');}}>{n}</button>)}</div>
 <input aria-label="Nazwa pozycji majątku" placeholder="Nazwa" maxLength={100} value={nazwa} onChange={e=>ustawNazwe(e.target.value)}/><input aria-label="Wartość pozycji majątku w PLN" placeholder="Obecna wartość w zł" inputMode="decimal" value={wartosc} onChange={e=>ustawWartosc(e.target.value)}/>
 {blad&&<p className="blad" role="alert">{blad}</p>}<button className="glowny">{edycja?'Zapisz wycenę':'Dodaj pozycję'}</button>{edycja&&<button className="link" type="button" onClick={()=>{ustawEdycje(null);ustawNazwe('');ustawWartosc('');}}>Anuluj edycję</button>}
 {edycja&&<button type="button" className="niebezpieczny" onClick={()=>{if(!potwierdzUsuniecie){ustawPotwierdzenie(true);return;}zmien({kapital:{...p,pozycje:p.pozycje.filter(x=>x.id!==edycja)}});ustawEdycje(null);ustawNazwe('');ustawWartosc('');ustawPotwierdzenie(false);}}>{potwierdzUsuniecie?'Potwierdź usunięcie pozycji':'Usuń pozycję z majątku'}</button>}
 </form></details></section>;
}
