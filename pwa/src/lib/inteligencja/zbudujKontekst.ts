import type {Konto,Transakcja} from '../dane/typy.ts';
import type {DefinicjaKategorii,Regula} from '../kategorie/typy.ts';
import type {KontekstAI,Dowod} from '../../../../shared/inteligencja/typy.ts';
import {analizaMiesiecy} from '../analiza/analizaMiesiecy.ts';
import {czyWlasny} from '../analiza/czyWlasny.ts';
import {kwota} from '../format/kwota.ts';
import {liczKapital} from '../kapital/liczKapital.ts';
import {parsujProfil} from '../kapital/parsujProfil.ts';
import {wydatkiWgKategorii} from '../kategorie/wydatkiWgKategorii.ts';
export function zbudujKontekst(lista:Transakcja[],konta:Konto[],miesiac:string,cel:number,kategorie:DefinicjaKategorii[],dowody:Dowod[],nazwy:boolean,reguly:Regula[]=[]):KontekstAI{
 const pln=lista.filter(t=>konta.some(k=>k.uid===t.kontoUid&&k.waluta==='PLN'));const sumy=liczKapital(pln,konta,miesiac,parsujProfil({celDochodu:cel}));
 const pozycje=pln.filter(t=>t.data.startsWith(miesiac)&&!czyWlasny(t,konta)).slice(0,80).map((t,i)=>({id:`t${i}`,kontrahent:nazwy?t.kontrahent.slice(0,120):`Kontrahent ${pln.findIndex(x=>x.kontrahent===t.kontrahent)+1}`,kwota:t.kwota,data:t.data}));
 const kwoty=wydatkiWgKategorii(pln,konta,miesiac,kategorie,reguly);
 const dowodyAgregatow=[{id:'agregat-wplywy',tytul:'Wpływy wybranego miesiąca',opis:kwota(sumy.wplywy),transakcje:[],poziom:'info' as const},{id:'agregat-wydatki',tytul:'Wydatki wybranego miesiąca',opis:kwota(sumy.wydatki),transakcje:[],poziom:'info' as const},{id:'agregat-kapital',tytul:'Bieżące salda kont PLN',opis:kwota(sumy.plynne),transakcje:[],poziom:'info' as const},{id:'agregat-cel',tytul:'Cel miesięcznych wpływów, nie cel majątku',opis:kwota(cel),transakcje:[],poziom:'info' as const},...kwoty.slice(0,5).map((k,i)=>({id:`agregat-kategoria-${i}`,tytul:`Wydatki kategorii ${k.nazwa}`,opis:kwota(k.suma),transakcje:[],poziom:'info' as const}))];
 const a=analizaMiesiecy(pln,konta,miesiac,new Date());dowodyAgregatow.push({id:'agregat-trend',tytul:'Zmiana wpływów i kosztów',opis:`${a.niepelny?'Te same dni dwóch miesięcy':'Dwa pełne miesiące'}: wpływy ${kwota(a.biezacy.wplywy)} wobec ${kwota(a.poprzedni.wplywy)}, wydatki ${kwota(Math.abs(a.biezacy.wydatki))} wobec ${kwota(Math.abs(a.poprzedni.wydatki))}. Zera mogą oznaczać brak historii.`,transakcje:[],poziom:'info'});
 return {miesiac,wplywy:sumy.wplywy,wydatki:sumy.wydatki,kapital:sumy.plynne,celWplywow:cel,kategorie:kategorie.map(k=>({id:k.id,nazwa:k.nazwa,suma:kwoty.find(x=>x.kategoria===k.id)?.suma??0})),dowody:[...dowodyAgregatow,...dowody.slice(0,20).map((d,i)=>({id:`d${i}`,tytul:d.tytul,opis:d.opis,poziom:d.poziom,transakcje:d.transakcje.flatMap(id=>{const t=lista.find(x=>x.id===id);const indeks=t?pln.filter(t=>t.data.startsWith(miesiac)&&!czyWlasny(t,konta)).slice(0,80).findIndex(x=>x.id===t.id):-1;return indeks<0?[]:[`t${indeks}`];})}))],pozycje};
}
