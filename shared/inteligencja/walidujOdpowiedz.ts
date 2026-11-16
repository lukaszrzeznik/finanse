import {obiekt,tekst,liczba} from './walidacja.ts';
import {parsujRegule} from './parsujRegule.ts';
import type {KontekstAI,OdpowiedzAI} from './typy.ts';
export function walidujOdpowiedz(x:unknown,k:KontekstAI):OdpowiedzAI{
 const blad=()=>{throw new Error('Odpowiedź AI nie przeszła weryfikacji. Spróbuj ponownie.');};
 if(!obiekt(x)||!tekst(x.podsumowanie,1500)||!Array.isArray(x.wnioski)||x.wnioski.length>3||!Array.isArray(x.kategorie)||x.kategorie.length>80)return blad();
 const wnioski=x.wnioski.map(w=>{if(!obiekt(w)||!tekst(w.tytul,120)||!tekst(w.opis,600)||!Array.isArray(w.dowody)||w.dowody.some(id=>typeof id!=='string'||!k.dowody.some(d=>d.id===id)))return blad();return{tytul:w.tytul,opis:w.opis,dowody:w.dowody as string[]};});
 const kategorie=x.kategorie.map(w=>{if(!obiekt(w)||typeof w.id!=='string'||!k.pozycje.some(t=>t.id===w.id&&t.kwota<0)||typeof w.kategoria!=='string'||!k.kategorie.some(t=>t.id===w.kategoria)||!liczba(w.pewnosc,0,1))return blad();return{id:w.id,kategoria:w.kategoria,pewnosc:w.pewnosc};});
 let scenariusz:OdpowiedzAI['scenariusz']=null;if(x.scenariusz!==null&&x.scenariusz!==undefined){const s=x.scenariusz;if(!obiekt(s)||!liczba(s.wplywy)||!liczba(s.koszty)||!liczba(s.zakup)||!liczba(s.miesiace,1,120)||!Number.isInteger(s.miesiace))return blad();scenariusz={wplywy:s.wplywy,koszty:s.koszty,zakup:s.zakup,miesiace:s.miesiace};}
 const regula=x.regula===null||x.regula===undefined?null:parsujRegule(x.regula);if(x.regula&&(!regula||(regula.akcja==='kategoria'&&!k.kategorie.some(v=>v.id===regula.kategoria))))return blad();
 return{podsumowanie:x.podsumowanie,wnioski,kategorie,scenariusz,regula:regula?{...regula,wlaczona:false}:null};
}
