import type {Konto,Transakcja} from '../dane/typy.ts';
import type {PreferencjeAI} from './typy.ts';
import type {Dowod} from '../../../../shared/inteligencja/typy.ts';
import {czyWlasny} from '../analiza/czyWlasny.ts';
import {normalizuj} from '../kategorie/normalizuj.ts';
import {dataIso} from '../analiza/dataIso.ts';
import {kwota} from '../format/kwota.ts';
export function wykryjZdarzenia(lista:Transakcja[],konta:Konto[],p:PreferencjeAI,dzis:Date):Dowod[]{
 const data=dataIso(dzis),od=dataIso(new Date(dzis.getFullYear(),dzis.getMonth(),dzis.getDate()-45));
 const t=lista.filter(t=>konta.some(k=>k.uid===t.kontoUid&&k.waluta==='PLN')&&!czyWlasny(t,konta));const wynik:Dowod[]=[];
 const grupy=new Map<string,Transakcja[]>();for(const x of t){const k=normalizuj(x.kontrahent);if(k)grupy.set(k,[...(grupy.get(k)??[]),x]);}
 if(p.duplikaty){const powtorzenia=new Map<string,Transakcja[]>();for(const x of t){if(x.kwota>=0||x.data<od||x.data>data)continue;const key=[x.kontoUid,x.data,x.kwota,normalizuj(x.kontrahent)].join('|');powtorzenia.set(key,[...(powtorzenia.get(key)??[]),x]);}for(const g of powtorzenia.values()){if(g.length<2)continue;const ids=g.map(x=>x.id).sort();wynik.push({id:`duplikat:${ids.join(':')}`,tytul:'Możliwe powtórzenie płatności',opis:`${g.length} podobne obciążenia po ${kwota(Math.abs(g[0].kwota))}. Sprawdź, czy to osobne zakupy.`,transakcje:ids,poziom:'uwaga'});}}
 for(const g of grupy.values()){
 const wydatki=g.filter(x=>x.kwota<0).sort((a,b)=>b.data.localeCompare(a.data));const ostatni=wydatki[0];if(!ostatni||ostatni.data<od||ostatni.data>data)continue;
 const starsze=wydatki.slice(1).filter(x=>x.data<ostatni.data);if(starsze.length<3)continue;
 const kwoty=starsze.map(x=>Math.abs(x.kwota)).sort((a,b)=>a-b),mediana=kwoty[Math.floor(kwoty.length/2)];
 if(p.nietypowe&&Math.abs(ostatni.kwota)>=p.minimalnaKwota&&Math.abs(ostatni.kwota)>=mediana*p.mnoznikNietypowego)wynik.push({id:`nietypowy:${ostatni.id}`,tytul:'Wydatek większy niż zwykle',opis:`${kwota(Math.abs(ostatni.kwota))} wobec mediany ${kwota(mediana)} u tego kontrahenta. To sygnał do sprawdzenia, nie potwierdzenie problemu.`,transakcje:[ostatni.id,...starsze.slice(0,3).map(x=>x.id)],poziom:'uwaga'});
 const miesiace=new Set(starsze.map(x=>x.data.slice(0,7)));const stabilne=starsze.every(x=>Math.abs(Math.abs(x.kwota)-mediana)<=mediana*.15);
 const wzrost=(Math.abs(ostatni.kwota)/mediana-1)*100;
 if(p.podwyzki&&miesiace.size>=3&&stabilne&&wzrost>=p.progPodwyzki)wynik.push({id:`podwyzka:${ostatni.id}`,tytul:'Możliwa podwyżka stałej opłaty',opis:`Ostatnia kwota ${kwota(Math.abs(ostatni.kwota))}; wcześniej zwykle ${kwota(mediana)}. Zmiana o ${Math.round(wzrost)}%.`,transakcje:[ostatni.id,...starsze.slice(0,3).map(x=>x.id)],poziom:'uwaga'});
 }
 for(const z of p.zwroty){const zakup=t.find(x=>x.id===z.id);if(!zakup||z.termin>=data)continue;const pasuje=Boolean(zakup.kontrahent.trim())&&t.some(x=>x.kwota>0&&x.data>=zakup.data&&normalizuj(x.kontrahent)===normalizuj(zakup.kontrahent)&&x.kwota>=z.kwota);if(!pasuje)wynik.push({id:`zwrot:${z.id}`,tytul:'Sprawdź oczekiwany zwrot',opis:`Termin ${z.termin} minął. Nie znaleziono pasującego wpływu ${kwota(z.kwota)}; dopasowanie może wymagać potwierdzenia.`,transakcje:[z.id],poziom:'uwaga'});}
 return wynik.filter(x=>!p.ukryteZdarzenia.includes(x.id)).slice(0,30);
}
