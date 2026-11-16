import {obiekt,tekst,liczba} from './walidacja.ts';
import type {ZapytanieAI,KontekstAI} from './typy.ts';
export function walidujZapytanie(x:unknown):ZapytanieAI{
 const blad=()=>{throw new Error('Niepoprawne lub zbyt duże dane zapytania.');};
 if(!obiekt(x)||!['brief','kategorie','scenariusz','regula'].includes(String(x.tryb))||!tekst(x.pytanie,1000)||!liczba(x.limitDzienny,1,30)||!obiekt(x.kontekst))return blad();
 const k=x.kontekst;if(!tekst(k.miesiac,7)||!/^\d{4}-\d{2}$/.test(k.miesiac)||!liczba(k.wplywy)||!liczba(k.wydatki)||!liczba(k.kapital,-1e12,1e12)||!liczba(k.celWplywow,1)||!Array.isArray(k.kategorie)||k.kategorie.length>100||!Array.isArray(k.dowody)||k.dowody.length>30||!Array.isArray(k.pozycje)||k.pozycje.length>80)return blad();
 const kategorie=k.kategorie.map(c=>{if(!obiekt(c)||!tekst(c.id,100)||!tekst(c.nazwa,100)||!liczba(c.suma))return blad();return{id:c.id,nazwa:c.nazwa,suma:c.suma};});
 const pozycje=k.pozycje.map(t=>{if(!obiekt(t)||!tekst(t.id,100)||!tekst(t.kontrahent,120)||!tekst(t.data,10)||!liczba(t.kwota,-1e10,1e10))return blad();return{id:t.id,kontrahent:t.kontrahent,data:t.data,kwota:t.kwota};});
 const dowody=k.dowody.map(d=>{if(!obiekt(d)||!tekst(d.id,100)||!tekst(d.tytul,200)||!tekst(d.opis,600)||!Array.isArray(d.transakcje)||d.transakcje.length>100||d.transakcje.some(v=>!tekst(v,100))||!['info','uwaga'].includes(String(d.poziom)))return blad();return{id:d.id,tytul:d.tytul,opis:d.opis,transakcje:d.transakcje as string[],poziom:d.poziom as 'info'|'uwaga'};});
 const kontekst:KontekstAI={miesiac:k.miesiac,wplywy:k.wplywy,wydatki:k.wydatki,kapital:k.kapital,celWplywow:k.celWplywow,kategorie,pozycje,dowody};
 return{tryb:x.tryb as ZapytanieAI['tryb'],pytanie:x.pytanie,kontekst,limitDzienny:Math.floor(x.limitDzienny)};
}
