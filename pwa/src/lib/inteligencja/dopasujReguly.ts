import type {Konto,Transakcja} from '../dane/typy.ts';
import type {RegulaAutomatyzacji} from '../../../../shared/inteligencja/typy.ts';
import {czyWlasny} from '../analiza/czyWlasny.ts';
import {normalizuj} from '../kategorie/normalizuj.ts';
export function dopasujReguly(lista:Transakcja[],konta:Konto[],reguly:RegulaAutomatyzacji[],miesiac:string){
 return reguly.filter(r=>r.wlaczona).flatMap(r=>lista.filter(t=>t.data.startsWith(miesiac)&&konta.some(k=>k.uid===t.kontoUid&&k.waluta==='PLN')&&!czyWlasny(t,konta)&&(r.akcja!=='kategoria'||t.kwota<0)&&(r.akcja!=='alokacja'||t.kwota>0)&&((r.warunek==='wplyw'&&t.kwota>=Math.max(.01,r.prog))||(r.warunek==='wydatek'&&-t.kwota>=Math.max(.01,r.prog))||(r.warunek==='kontrahent'&&normalizuj(t.kontrahent).includes(normalizuj(r.kontrahent))))).map(t=>({id:`regula:${r.id}:${t.id}`,regula:r,transakcja:t}))).slice(0,50);
}
