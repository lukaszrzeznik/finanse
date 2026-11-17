import type { Kapital } from '../lib/kapital/typy.ts';
import type { AnalizaMiesiecy } from '../lib/analiza/typy.ts';
import { kwota } from '../lib/format/kwota.ts';

export function PrzeplywyKapitalu({kapital:a,analiza}:{kapital:Kapital;analiza:AnalizaMiesiecy}){
 const wzrostWplywow=analiza.biezacy.wplywy-analiza.poprzedni.wplywy;
 const wzrostKosztow=Math.abs(analiza.biezacy.wydatki)-Math.abs(analiza.poprzedni.wydatki);
 const maBaze=analiza.poprzedni.wplywy!==0||analiza.poprzedni.wydatki!==0;
 return <><section className="panel"><h2>Dochody rosną. A koszty życia?</h2><p className="cichy">{analiza.niepelny?'Te same dni dwóch kolejnych miesięcy.':'Dwa pełne miesiące.'} Porównanie z dostępnej historii.</p>{maBaze?<div className="kapital-podzial"><div><span>Zmiana wpływów</span><b className="liczby">{kwota(wzrostWplywow)}</b></div><div><span>Zmiana wydatków</span><b className="liczby">{kwota(wzrostKosztow)}</b></div><div><span>Zmiana nadwyżki przepływów</span><b className="liczby">{kwota(wzrostWplywow-wzrostKosztow)}</b></div></div>:<p className="cichy">Brak danych poprzedniego okresu do porównania.</p>}</section>
 <section className="panel"><h2>Skąd płyną pieniądze</h2><p className="cichy">Wpływy zewnętrzne w PLN według kontrahenta. Mogą zawierać zwroty; nie są dochodem podatkowym.</p>{a.zrodla.length?<ul className="grupa pozycje-majatku">{a.zrodla.map(z=><li key={z.nazwa}><div className="wiersz statyczny"><span className="opis"><b title={z.nazwa}>{z.nazwa}</b><small>{Math.round(z.kwota/a.wplywy*100)}% wpływów</small></span><b className="liczby kwota">{kwota(z.kwota)}</b></div></li>)}</ul>:<p className="pusto">Brak wpływów w wybranym miesiącu.</p>}</section></>;
}
