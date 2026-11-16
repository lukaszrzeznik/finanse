import type { Konto, Transakcja } from '../dane/typy.ts';
import { czyWlasny } from '../analiza/czyWlasny.ts';
import type { Kapital, ProfilKapitalu } from './typy.ts';

/** Widok przepływów i ujętego majątku. Nie wycenia walut ani nie utożsamia nadwyżki ze wzrostem majątku. */
export function liczKapital(transakcje: Transakcja[], konta: Konto[], miesiac: string, p: ProfilKapitalu): Kapital {
 const zaokr = (n:number)=>Math.round(n*100)/100;
 const plynne=zaokr(konta.filter(k=>k.waluta==='PLN').reduce((s,k)=>s+k.saldo,0));
 const aktywa=zaokr(p.pozycje.filter(k=>k.rodzaj!=='dlug').reduce((s,k)=>s+k.wartosc,0));
 const dlugi=zaokr(p.pozycje.filter(k=>k.rodzaj==='dlug').reduce((s,k)=>s+k.wartosc,0));
 const zrodla=new Map<string,number>(); let przychod=0, koszt=0;
 const dozwolone = new Set(konta.filter(k=>k.waluta==='PLN').map(k=>k.uid));
 for(const t of transakcje){
  if(!t.data.startsWith(miesiac)||czyWlasny(t,konta)||!dozwolone.has(t.kontoUid))continue;
  const grosze=Math.round(t.kwota*100);
  if(grosze>0){przychod+=grosze; const nazwa=t.kontrahent||'Pozostałe wpływy';zrodla.set(nazwa,(zrodla.get(nazwa)??0)+grosze);}else koszt-=grosze;
 }
 const wplywy=przychod/100,wydatki=koszt/100,nadwyzka=(przychod-koszt)/100;
 const inwestycjePlan=zaokr(wplywy*p.inwestycjeProcent/100),celePlan=zaokr(wplywy*p.celeProcent/100);
 return {plynne,aktywa,dlugi,netto:zaokr(plynne+aktywa-dlugi),nieprzeliczoneKonta:konta.filter(k=>k.waluta!=='PLN').length,wplywy,wydatki,nadwyzka,stopa:wplywy>0?zaokr(nadwyzka/wplywy*100):null,postepCelu:wplywy/p.celDochodu,inwestycjePlan,celePlan,poAlokacji:zaokr(nadwyzka-inwestycjePlan-celePlan),zrodla:[...zrodla].map(([nazwa,kwota])=>({nazwa,kwota:kwota/100})).sort((a,b)=>b.kwota-a.kwota)};
}
