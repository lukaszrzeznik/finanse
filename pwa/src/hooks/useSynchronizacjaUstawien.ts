import {useEffect,useRef,useState,type Dispatch,type SetStateAction} from 'react';
import {klient} from '../lib/klient/klient.ts';
import {parsujUstawienia} from '../lib/ustawienia/parsujUstawienia.ts';
import type {Ustawienia} from '../lib/ustawienia/typy.ts';
import {obiekt} from '../../../shared/inteligencja/walidacja.ts';

export function useSynchronizacjaUstawien(u:Ustawienia,ustaw:Dispatch<SetStateAction<Ustawienia>>,userId:string){
 const [status,ustawStatus]=useState('Zapis lokalny w tej przeglądarce');const [tick,ustawTick]=useState(0);
 const aktualne=useRef(u);aktualne.current=u;const konflikty=useRef(0),user=useRef(''),revision=useRef(0),zapisane=useRef(''),gotowe=useRef(false),wTrakcie=useRef(false);
 useEffect(()=>{if(!klient||!userId)return;let zywy=true;const db=klient;
  const zaladuj=async(id:string)=>{user.current=id;gotowe.current=false;if(!id){ustawStatus('Zapis lokalny w tej przeglądarce');return;}const start=JSON.stringify(aktualne.current);ustawStatus('Łączę ustawienia z kontem…');
   const {data,error}=await db.from('ustawienia_aplikacji').select('payload,revision').eq('user_id',id).maybeSingle();if(!zywy||user.current!==id)return;
   if(error){ustawStatus('Zapis lokalny · synchronizacja z kontem niedostępna');return;}
   if(data&&obiekt(data)&&typeof data.revision==='number'){revision.current=data.revision;const remote=parsujUstawienia(data.payload);if(JSON.stringify(aktualne.current)!==start){zapisane.current='';}else{zapisane.current=JSON.stringify(remote);ustaw(remote);}}else{revision.current=0;zapisane.current='';}
   gotowe.current=true;ustawStatus('Synchronizacja z kontem aktywna');ustawTick(v=>v+1);
  };
  void zaladuj(userId);
  return()=>{zywy=false;gotowe.current=false;user.current='';};
 },[ustaw,userId]);
 useEffect(()=>{if(!klient||!gotowe.current||!user.current||JSON.stringify(u)===zapisane.current)return;const db=klient;const timer=setTimeout(async()=>{if(wTrakcie.current)return;wTrakcie.current=true;const id=user.current,payload=aktualne.current,serialized=JSON.stringify(payload);ustawStatus('Zapisuję ustawienia na koncie…');
  try{const {data,error}=await db.rpc('zapisz_ustawienia',{p_payload:payload,p_revision:revision.current});if(user.current!==id)return;if(error){ustawStatus('Zapis lokalny · nie udało się zsynchronizować');gotowe.current=false;return;}if(typeof data!=='number'){const {data:zdalne}=await db.from('ustawienia_aplikacji').select('revision').eq('user_id',id).maybeSingle();if(user.current!==id)return;if(++konflikty.current<=3&&zdalne&&obiekt(zdalne)&&typeof zdalne.revision==='number'){revision.current=zdalne.revision;ustawStatus('Konflikt zmian: zapisuję Twoją wersję na koncie…');return;}ustawStatus('Konflikt zmian z innym urządzeniem. Odśwież stronę.');gotowe.current=false;return;}konflikty.current=0;revision.current=data;zapisane.current=serialized;ustawStatus('Ustawienia zapisane na koncie');}finally{wTrakcie.current=false;ustawTick(v=>v+1);}
 },800);return()=>clearTimeout(timer);},[u,tick]);
 return status;
}
