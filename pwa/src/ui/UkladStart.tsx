import type {ReactNode} from 'react';
import {useUstawienia} from '../hooks/useUstawienia.ts';
import type {BlokStart} from '../lib/ustawienia/uklad.ts';
export function UkladStart({elementy,ustawienia}:{elementy:Record<BlokStart,ReactNode>;ustawienia:()=>void}){const {ustawienia:u}=useUstawienia();const widoczne=u.ukladStart.filter(id=>!u.ukryteBloki.includes(id));return widoczne.length?<>{widoczne.map(id=><div key={id}>{elementy[id]}</div>)}</>:<div className="pusty-stan"><b>Twój ekran, Twój układ</b><p>Wybierz widżety, które chcesz tu widzieć.</p><button className="glowny" onClick={ustawienia}>Dostosuj ekran</button></div>;}
