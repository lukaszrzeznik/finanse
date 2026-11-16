import {obiekt,tekst,liczba} from './walidacja.ts';
import type {RegulaAutomatyzacji} from './typy.ts';
export function parsujRegule(x:unknown):RegulaAutomatyzacji|null{
 if(!obiekt(x)||!tekst(x.id,100)||!x.id||!tekst(x.nazwa,100)||!x.nazwa||!['wplyw','wydatek','kontrahent'].includes(String(x.warunek))||!['przypomnij','kategoria','alokacja'].includes(String(x.akcja))||!liczba(x.prog)||!tekst(x.kontrahent,120)||!tekst(x.kategoria,100)||!liczba(x.inwestycje,0,100)||!liczba(x.cele,0,100)||x.inwestycje+x.cele>100)return null;
 if(x.warunek==='kontrahent'&&!x.kontrahent.trim())return null;
 if(x.akcja==='kategoria'&&(!x.kategoria||x.warunek==='wplyw'))return null;
 if(x.akcja==='alokacja'&&x.warunek==='wydatek')return null;
 return {id:x.id,nazwa:x.nazwa,wlaczona:x.wlaczona===true,warunek:x.warunek as RegulaAutomatyzacji['warunek'],prog:x.prog,kontrahent:x.kontrahent,akcja:x.akcja as RegulaAutomatyzacji['akcja'],kategoria:x.kategoria,inwestycje:x.inwestycje,cele:x.cele};
}
