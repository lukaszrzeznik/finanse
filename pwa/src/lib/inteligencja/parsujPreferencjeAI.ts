import {obiekt,liczba} from '../../../../shared/inteligencja/walidacja.ts';
import {parsujRegule} from '../../../../shared/inteligencja/parsujRegule.ts';
import type {PreferencjeAI} from './typy.ts';
export function parsujPreferencjeAI(x:unknown):PreferencjeAI{
 const s=obiekt(x)?x:{};const bool=(k:string,d:boolean):boolean=>{const v=s[k];return typeof v==='boolean'?v:d;};
 const zwroty=Array.isArray(s.zwroty)?s.zwroty.filter(obiekt).flatMap(p=>typeof p.id==='string'&&typeof p.termin==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(p.termin)&&liczba(p.kwota,0.01)?[{id:p.id,termin:p.termin,kwota:p.kwota}]:[]).slice(0,100):[];
 const historia=Array.isArray(s.historia)?s.historia.filter(obiekt).flatMap(p=>typeof p.id==='string'&&typeof p.data==='string'&&typeof p.opis==='string'?[{id:p.id,data:p.data,opis:p.opis.slice(0,250)}]:[]).slice(0,100):[];
 return {wlaczona:bool('wlaczona',true),automatycznyBrief:bool('automatycznyBrief',false),nazwyKontrahentow:bool('nazwyKontrahentow',false),limitDzienny:typeof s.limitDzienny==='number'&&Number.isFinite(s.limitDzienny)?Math.max(1,Math.min(30,Math.floor(s.limitDzienny))):10,duplikaty:bool('duplikaty',true),podwyzki:bool('podwyzki',true),nietypowe:bool('nietypowe',true),progPodwyzki:liczba(s.progPodwyzki,1,100)?s.progPodwyzki:15,mnoznikNietypowego:liczba(s.mnoznikNietypowego,2,20)?s.mnoznikNietypowego:3,minimalnaKwota:liczba(s.minimalnaKwota,1,100000)?s.minimalnaKwota:100,zwroty,ukryteZdarzenia:Array.isArray(s.ukryteZdarzenia)?s.ukryteZdarzenia.filter((v):v is string=>typeof v==='string').slice(0,300):[],reguly:Array.isArray(s.reguly)?s.reguly.map(parsujRegule).filter((v):v is NonNullable<typeof v>=>v!==null).slice(0,50):[],historia};
}
