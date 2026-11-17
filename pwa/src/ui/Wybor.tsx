import {useEffect,useId,useRef,useState} from 'react';
import {createPortal} from 'react-dom';

type Props<T extends string>={etykieta:string;wartosc:T;opcje:[T,string][];zmien:(v:T)=>void};
/** Własny wybór w modalnej warstwie przeglądarki: focus/Tab poza tłem obsługuje dialog. */
export function Wybor<T extends string>({etykieta,wartosc,opcje,zmien}:Props<T>){
 const [otwarty,ustawOtwarty]=useState(false);const [szukaj,ustawSzukaj]=useState('');const dialog=useRef<HTMLDialogElement>(null);const id=useId();
 useEffect(()=>{const d=dialog.current;if(otwarty&&!d?.open)d?.showModal();if(!otwarty&&d?.open)d.close();},[otwarty]);
 const lista=opcje.filter(([,n])=>n.toLocaleLowerCase('pl').includes(szukaj.toLocaleLowerCase('pl')));
 return <>
 <button className="wybor-pole" type="button" aria-label={`${etykieta}: ${opcje.find(([v])=>v===wartosc)?.[1]??'Wybierz'}`} aria-haspopup="dialog" aria-expanded={otwarty} onClick={()=>{ustawSzukaj('');ustawOtwarty(true);}}><span>{opcje.find(([v])=>v===wartosc)?.[1]??'Wybierz'}</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="m7 10 5 5 5-5"/></svg></button>
 {createPortal(<dialog ref={dialog} className="wybor-dialog szklo" aria-labelledby={id} onCancel={()=>ustawOtwarty(false)} onClose={()=>ustawOtwarty(false)} onKeyDown={e=>{if(e.key==='Escape')e.stopPropagation();}} onClick={e=>{if(e.target===e.currentTarget)ustawOtwarty(false);}}><div className="wybor-zawartosc"><header><h2 id={id}>{etykieta}</h2><button autoFocus type="button" className="przycisk-ikona" aria-label="Zamknij wybór" onClick={()=>ustawOtwarty(false)}>×</button></header>
 {opcje.length>10&&<input type="search" aria-label={`Szukaj: ${etykieta}`} placeholder="Szukaj opcji" value={szukaj} onChange={e=>ustawSzukaj(e.target.value)}/>}
 <div className="wybor-opcje" role="group" aria-label={etykieta}>{lista.map(([v,n])=><button type="button" key={v} aria-pressed={v===wartosc} className={v===wartosc?'wybor-opcja zaznaczona':'wybor-opcja'} onClick={()=>{zmien(v);ustawOtwarty(false);}}><span>{n}</span><span className="wybor-znacznik" aria-hidden="true">{v===wartosc?'✓':''}</span></button>)}{!lista.length&&<p className="pusto">Brak pasujących opcji</p>}</div></div></dialog>,document.body)}
 </>;
}
