import { useState } from 'react';
import { symulujKapital } from '../lib/kapital/symulujKapital.ts';
import { kwota } from '../lib/format/kwota.ts';

export function ScenariuszKapitalu({kapital,wplywy,koszty}:{kapital:number;wplywy:number;koszty:number}){
 const [przychod,ustawPrzychod]=useState(Math.round(wplywy));const [wydatki,ustawWydatki]=useState(Math.round(koszty));const [zakup,ustawZakup]=useState(0);const [miesiace,ustawMiesiace]=useState(12);
 const wynik=symulujKapital(kapital,przychod,wydatki,zakup,miesiace);
 return <section className="panel"><h2>Co zmieni większy dochód lub zakup?</h2><p className="cichy">Scenariusz według Twoich założeń. Startowe wpływy i koszty pochodzą z poprzedniego miesiąca, zaokrąglone do pełnych złotych. Brak historii daje zero; ustaw własne kwoty.</p><div className="formularz plan-kapitalu">
  <label className="suwak"><span>Wpływy miesięczne <b className="liczby">{kwota(przychod)}</b></span><input type="range" aria-label="Wpływy w scenariuszu" min="0" max={Math.max(100000,wplywy)} step="1" value={przychod} onChange={e=>ustawPrzychod(Number(e.target.value))}/></label>
  <div className="szybkie-opcje">{[25000,45000,50000].map(n=><button type="button" key={n} onClick={()=>ustawPrzychod(n)}>{kwota(n)}</button>)}</div>
  <label className="suwak"><span>Wydatki miesięczne <b className="liczby">{kwota(wydatki)}</b></span><input type="range" aria-label="Wydatki w scenariuszu" min="0" max={Math.max(50000,koszty)} step="1" value={wydatki} onChange={e=>ustawWydatki(Number(e.target.value))}/></label>
  <label className="suwak"><span>Jednorazowy wydatek <b className="liczby">{kwota(zakup)}</b></span><input type="range" aria-label="Jednorazowy wydatek w scenariuszu" min="0" max="300000" step="5000" value={zakup} onChange={e=>ustawZakup(Number(e.target.value))}/></label>
  <div className="szybkie-opcje" aria-label="Horyzont scenariusza">{[12,24,36].map(n=><button type="button" aria-pressed={miesiace===n} className={miesiace===n?'wybrana-opcja':''} key={n} onClick={()=>ustawMiesiace(n)}>{n} mies.</button>)}</div>
  <div className="wynik-scenariusza" role="status"><span className="cichy">Kapitał po {miesiace} miesiącach</span><strong className={wynik<0?'metryka minus liczby':'metryka liczby'}>{kwota(wynik)}</strong><span className="cichy">Zmiana: {kwota(wynik-kapital)}</span></div>
  <p className="cichy">Punkt startowy: {kwota(kapital)} ujętego majątku. Stałe wpływy i koszty; bez stopy zwrotu, zmian wycen i inflacji. Uwzględnij podatki w swoich kosztach. Zakup traktujemy jako wydatek, nie dodajemy wartości zakupionego aktywa.</p>
 </div></section>;
}
