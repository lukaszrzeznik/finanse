import type { MiesiacAnalizy } from '../lib/analiza/typy.ts';
import { kwota } from '../lib/format/kwota.ts';
import { nazwaMiesiaca } from '../lib/format/nazwaMiesiaca.ts';

export function WykresMiesiecy({ miesiace }: { miesiace: MiesiacAnalizy[] }) {
 const maksimum = Math.max(1,...miesiace.flatMap(m=>[m.wplywy,Math.abs(m.wydatki)]));
 return <section className="panel wykres-panel" aria-labelledby="tytul-wykresu"><div className="panel-naglowek"><h2 id="tytul-wykresu">Ostatnie 6 miesięcy</h2><span className="cichy">Wpływy i wydatki</span></div>
  <svg className="wykres-miesiecy" viewBox="0 0 420 190" role="img" aria-label="Porównanie wpływów i wydatków w sześciu miesiącach; dokładne kwoty w tabeli poniżej">
   {[0,1,2,3].map(i=><line key={i} x1="8" x2="412" y1={18+i*44} y2={18+i*44} className="linia-wykresu"/>)}
   {miesiace.map((m,i)=><g key={m.miesiac}><rect className="slupek-wplywy" x={20+i*67} y={150-m.wplywy/maksimum*125} width="19" height={m.wplywy/maksimum*125} rx="5"/><rect className="slupek-wydatki" x={43+i*67} y={150-Math.abs(m.wydatki)/maksimum*125} width="19" height={Math.abs(m.wydatki)/maksimum*125} rx="5"/><text x={41+i*67} y="178" textAnchor="middle">{new Date(`${m.miesiac}-01T12:00:00`).toLocaleDateString('pl-PL',{month:'short'})}</text></g>)}
  </svg>
  <div className="legenda"><span><i className="znacznik-wplywy"/>Wpływy</span><span><i className="znacznik-wydatki"/>Wydatki</span></div>
  <details className="dane-wykresu"><summary>Pokaż dokładne kwoty</summary><div className="tabela-scroll"><table><caption className="sr-only">Miesięczne wpływy i wydatki</caption><thead><tr><th>Miesiąc</th><th>Wpływy</th><th>Wydatki</th></tr></thead><tbody>{miesiace.map(m=><tr key={m.miesiac}><th scope="row">{nazwaMiesiaca(m.miesiac)}</th><td>{kwota(m.wplywy)}</td><td>{kwota(m.wydatki)}</td></tr>)}</tbody></table></div></details>
 </section>;
}
