import type {ZapytanieAI,OdpowiedzAI} from '../../../../shared/inteligencja/typy.ts';
import {obiekt} from '../../../../shared/inteligencja/walidacja.ts';
import {walidujOdpowiedz} from '../../../../shared/inteligencja/walidujOdpowiedz.ts';
import {klient} from '../klient/klient.ts';
export async function zapytajAI(z:ZapytanieAI):Promise<OdpowiedzAI>{
 if(import.meta.env.DEV){const r=await fetch('/api/inteligencja',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(z),signal:AbortSignal.timeout(50000)});const x:unknown=await r.json();if(!r.ok||!obiekt(x)||!x.wynik)throw new Error(obiekt(x)&&typeof x.blad==='string'?x.blad:'Nie udało się połączyć z AI.');return walidujOdpowiedz(x.wynik,z.kontekst);}
 if(!klient)throw new Error('AI wymaga zalogowania i skonfigurowanego backendu.');
 const {data,error}=await klient.functions.invoke('inteligencja',{body:z});if(error)throw new Error('Backend AI jest niedostępny lub limit został osiągnięty.');if(!obiekt(data)||!data.wynik)throw new Error('Niepoprawna odpowiedź backendu.');return walidujOdpowiedz(data.wynik,z.kontekst);
}
