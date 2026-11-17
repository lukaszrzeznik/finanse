import { useState, type FormEvent } from 'react';
import { useUstawienia } from '../hooks/useUstawienia.ts';
import { parsujProfil } from '../lib/kapital/parsujProfil.ts';
import { kwota } from '../lib/format/kwota.ts';

export function PlanKapitalu(){
 const {ustawienia,zmien}=useUstawienia(); const p=ustawienia.kapital;
 const [cel,ustawCel]=useState(String(p.celDochodu)); const [rezerwa,ustawRezerwe]=useState(String(p.rezerwa));
 const [status,ustawStatus]=useState('');
 const zapisz=(e:FormEvent)=>{e.preventDefault(); const c=Number(cel.replace(',','.')),r=Number(rezerwa.replace(',','.')); if(!cel.trim()||!rezerwa.trim()||!Number.isFinite(c)||!Number.isFinite(r)||c<=0||r<0||c>1e12||r>1e12){ustawStatus('Podaj poprawne kwoty. Cel musi być większy od zera.');return;}zmien({kapital:parsujProfil({...p,celDochodu:c,rezerwa:r})});ustawStatus('Zapisano plan.');};
 return <section className="panel"><h2>Kierunek Twojego kapitału</h2><form className="formularz plan-kapitalu" onSubmit={zapisz}>
  <label className="pole-tekstowe">Miesięczny cel wpływów (zł)<input aria-label="Cel miesięcznych wpływów" inputMode="decimal" value={cel} onChange={e=>ustawCel(e.target.value)}/></label><div className="szybkie-opcje">{[30000,45000,50000].map(v=><button type="button" key={v} onClick={()=>ustawCel(String(v))}>{kwota(v)}</button>)}</div>
  <label className="pole-tekstowe">Rezerwa na kontach (zł)<input aria-label="Rezerwa kapitału" inputMode="decimal" value={rezerwa} onChange={e=>ustawRezerwe(e.target.value)}/></label><p className="cichy">Twoje oznaczenie środków do zachowania. Nie zmienia sald ani nie blokuje pieniędzy.</p><button className="glowny">Zapisz cel i rezerwę</button>{status&&<p className="cichy" role="status">{status}</p>}
 </form>
 <div className="formularz plan-kapitalu"><label className="suwak"><span>Na inwestowanie <b>{p.inwestycjeProcent}%</b></span><input aria-label="Procent wpływów na inwestowanie" type="range" min="0" max={100-p.celeProcent} step="5" value={p.inwestycjeProcent} onChange={e=>zmien({kapital:{...p,inwestycjeProcent:Number(e.target.value)}})}/></label>
 <label className="suwak"><span>Na cele <b>{p.celeProcent}%</b></span><input aria-label="Procent wpływów na cele" type="range" min="0" max={100-p.inwestycjeProcent} step="5" value={p.celeProcent} onChange={e=>zmien({kapital:{...p,celeProcent:Number(e.target.value)}})}/></label><p className="cichy">Pozostałe {100-p.inwestycjeProcent-p.celeProcent}% wpływów pozostaje poza tym podziałem. Proporcje zapisują się od razu.</p></div>
 </section>;
}
