import {useState} from 'react';
import {useUstawienia} from '../hooks/useUstawienia.ts';
import type {Transakcja} from '../lib/dane/typy.ts';
import {dataIso} from '../lib/analiza/dataIso.ts';
import {kwota} from '../lib/format/kwota.ts';
export function OczekiwanyZwrot({t}:{t:Transakcja}){
 const {ustawienia:u,zmien}=useUstawienia();const p=u.inteligencja;const obecny=p.zwroty.find(z=>z.id===t.id);const [dni,ustawDni]=useState(14);
 if(t.kwota>=0)return null;
 return <div className="monitor-zwrotu"><h3>Oczekujesz zwrotu?</h3>{obecny?<><p className="cichy">Monitoruję {kwota(obecny.kwota)} do {obecny.termin}. Dopasowanie wpływu jest orientacyjne.</p><button type="button" className="link" onClick={()=>zmien({inteligencja:{...p,zwroty:p.zwroty.filter(z=>z.id!==t.id)}})}>Zakończ monitorowanie</button></>:<><div className="szybkie-opcje">{[7,14,30].map(d=><button type="button" key={d} aria-pressed={dni===d} className={dni===d?'wybrana-opcja':''} onClick={()=>ustawDni(d)}>{d} dni</button>)}</div><button type="button" className="link" onClick={()=>{const data=new Date();data.setDate(data.getDate()+dni);zmien({inteligencja:{...p,zwroty:[...p.zwroty,{id:t.id,kwota:Math.abs(t.kwota),termin:dataIso(data)}].slice(-100)}});}}>Monitoruj zwrot całej kwoty</button></>}</div>;
}
