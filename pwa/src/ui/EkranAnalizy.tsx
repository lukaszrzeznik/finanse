import type { AnalizaMiesiecy, ZmianyOkresow } from '../lib/analiza/typy.ts';
import type { WierszKategorii } from '../lib/kategorie/typy.ts';
import { kwota } from '../lib/format/kwota.ts';
import { Miesiac } from './Miesiac.tsx';
import { WykresMiesiecy } from './WykresMiesiecy.tsx';

type Props = { analiza: AnalizaMiesiecy; zmiany: ZmianyOkresow; kategorie: WierszKategorii[]; otworzKategorie: (id: string) => void };
export function EkranAnalizy({ analiza: a, zmiany, kategorie, otworzKategorie }: Props) {
 const roznica = Math.round((Math.abs(a.biezacy.wydatki)-Math.abs(a.poprzedni.wydatki))*100)/100;
 return <>
   <Miesiac suma={a.biezacy} zmiany={zmiany}/>
   <div className="metryki"><section className="panel"><p className="cichy">Zmiana wydatków</p><strong className={roznica > 0 ? 'metryka minus liczby' : 'metryka plus liczby'}>{a.zmianaProcent === null ? '—' : `${a.zmianaProcent > 0 ? '+' : ''}${a.zmianaProcent.toLocaleString('pl-PL')}%`}</strong><p className="cichy">{a.zmianaProcent === null ? 'Brak wydatków w okresie porównawczym.' : `${kwota(Math.abs(roznica))} ${roznica > 0 ? 'więcej' : 'mniej'} niż poprzednio.`}</p></section>
   <section className="panel"><p className="cichy">Stopa oszczędzania</p><strong className="metryka liczby">{a.stopaOszczedzania === null ? '—' : `${a.stopaOszczedzania.toLocaleString('pl-PL')}%`}</strong><p className="cichy">{a.stopaOszczedzania === null ? 'Pojawi się po zapisaniu wpływów.' : 'Bilans jako część wpływów w miesiącu.'}</p></section></div>
   <p className="uwaga-danych">{a.niepelny ? 'Porównujemy te same dni obu miesięcy. Bieżący miesiąc jeszcze trwa.' : 'Porównujemy pełne miesiące.'} Wyniki dotyczą dostępnej historii; puste miesiące mogą oznaczać brak danych.</p>
   <WykresMiesiecy miesiace={a.miesiace}/>
   <section className="sekcja-analizy"><div className="tytul-sekcji"><h2>Gdzie trafiają pieniądze</h2><p className="cichy">Dotknij kategorii, by zobaczyć transakcje.</p></div>
     {kategorie.length ? <ul className="grupa">{kategorie.map(k=><li key={k.kategoria}><button className="wiersz" onClick={()=>otworzKategorie(k.kategoria)}><span className="kropka" aria-hidden="true"/><span className="opis"><b>{k.nazwa}</b><small>{Math.round(k.udzial*100)}% wydatków</small></span><span className="kwota liczby">{kwota(k.suma)}</span><span aria-hidden="true">›</span></button></li>)}</ul> : <p className="pusto">Brak wydatków w tym miesiącu.</p>}
   </section>
 </>;
}
