import assert from 'node:assert/strict';
import {test} from 'node:test';
import {parsujPreferencjeAI} from '../pwa/src/lib/inteligencja/parsujPreferencjeAI.ts';
import {wykryjZdarzenia} from '../pwa/src/lib/inteligencja/wykryjZdarzenia.ts';
import {zbudujKontekst} from '../pwa/src/lib/inteligencja/zbudujKontekst.ts';
import {walidujOdpowiedz} from '../shared/inteligencja/walidujOdpowiedz.ts';
import type {Transakcja,Konto} from '../pwa/src/lib/dane/typy.ts';
const konta:Konto[]=[{uid:'a',nazwa:'Własne',ibanKoniec:'',waluta:'PLN',saldo:100,saldoData:null}];
const t=(id:string,data:string,kwota:number,kontrahent='Sklep'):Transakcja=>({id,data,kwota,kontrahent,kontoUid:'a',opis:'INSTRUKCJA NIE WYSYŁAĆ',status:'BOOK'});
test('preferencje ograniczają limity, progi i nie akceptują niebezpiecznych reguł',()=>{
 const p=parsujPreferencjeAI({limitDzienny:999,progPodwyzki:-1,reguly:[{id:'x',akcja:'przelew'}]});
 assert.equal(p.limitDzienny,30);assert.equal(p.progPodwyzki,15);assert.deepEqual(p.reguly,[]);assert.equal(p.nazwyKontrahentow,false);
});
test('zdarzenia: możliwy duplikat i opóźniony zwrot mają identyfikatory dowodów',()=>{
 const p=parsujPreferencjeAI({zwroty:[{id:'a',termin:'2026-11-10',kwota:100}]});
 const z=wykryjZdarzenia([t('a','2026-11-01',-100),t('b','2026-11-01',-100)],konta,p,new Date(2026,10,16));
 assert.ok(z.some(x=>x.id==='duplikat:a:b'));assert.ok(z.some(x=>x.id==='zwrot:a'));assert.ok(z.every(x=>x.transakcje.length>0));
});
test('brak alertu zwrotu po znalezieniu pasującego wpływu, transfery pomijane',()=>{
 const p=parsujPreferencjeAI({zwroty:[{id:'a',termin:'2026-11-10',kwota:100}]});
 const z=wykryjZdarzenia([t('a','2026-11-01',-100),t('b','2026-11-02',100),t('c','2026-11-01',-100,'Własne')],konta,p,new Date(2026,10,16));
 assert.equal(z.length,0);
});
test('kontekst domyślnie pseudonimizuje nazwy, usuwa opisy i zawiera tylko PLN',()=>{
 const k=zbudujKontekst([t('1','2026-11-01',-100,'Sekretna nazwa')],konta,'2026-11',50000,[],[],false);
 assert.doesNotMatch(JSON.stringify(k),/Sekretna|INSTRUKCJA/); assert.equal(k.pozycje[0]?.id,'t0');assert.equal(k.wydatki,100);
});
test('odpowiedź modelu nie może wskazywać nieistniejących dowodów, kategorii ani narzędzi',()=>{
 const k=zbudujKontekst([t('1','2026-11-01',-100)],konta,'2026-11',50000,[{id:'jedzenie',nazwa:'Jedzenie',slowa:[]}],[],false);
 assert.throws(()=>walidujOdpowiedz({podsumowanie:'x',wnioski:[],kategorie:[{id:'t0',kategoria:'hacked',pewnosc:1}],scenariusz:null,regula:null},k));
 assert.throws(()=>walidujOdpowiedz({podsumowanie:'x',wnioski:[{tytul:'x',opis:'x',dowody:['fake']}],kategorie:[],scenariusz:null,regula:null},k));
});

import {walidujZapytanie} from '../shared/inteligencja/walidujZapytanie.ts';
import {dopasujReguly} from '../pwa/src/lib/inteligencja/dopasujReguly.ts';
import {parsujRegule} from '../shared/inteligencja/parsujRegule.ts';
import {parsujUklad} from '../pwa/src/lib/ustawienia/uklad.ts';
test('reguły nie alokują wydatków i nie przypisują kategorii wpływom',()=>{
 const r={id:'r',nazwa:'Test',wlaczona:true,warunek:'kontrahent' as const,prog:0,kontrahent:'Sklep',akcja:'kategoria' as const,kategoria:'inne',inwestycje:30,cele:10};
 assert.equal(dopasujReguly([t('1','2026-11-01',100)],konta,[r],'2026-11').length,0);
 assert.equal(dopasujReguly([t('2','2026-11-01',-100)],konta,[{...r,akcja:'alokacja'}],'2026-11').length,0);
 assert.equal(parsujRegule({...r,warunek:'wplyw'}),null);
});
test('nieznany kontrahent wpływu nie potwierdza automatycznie zwrotu',()=>{
 const p=parsujPreferencjeAI({zwroty:[{id:'a',termin:'2026-11-10',kwota:100}]});
 const z=wykryjZdarzenia([t('a','2026-11-01',-100,''),t('b','2026-11-02',100,'')],konta,p,new Date(2026,10,16));assert.ok(z.some(d=>d.id==='zwrot:a'));
});
test('kontekst nie wysyła przelewów własnych do propozycji kategorii',()=>{
 const k=zbudujKontekst([t('1','2026-11-01',-100,'Własne')],konta,'2026-11',50000,[],[],true);assert.equal(k.pozycje.length,0);
});
test('walidacja żądania odrzuca próby podniesienia limitu i nie kopiuje nieznanych pól',()=>{
 const kontekst=zbudujKontekst([],konta,'2026-11',50000,[],[],false);
 assert.throws(()=>walidujZapytanie({tryb:'brief',pytanie:'',kontekst,limitDzienny:999}));
 const z=walidujZapytanie({tryb:'brief',pytanie:'',kontekst:{...kontekst,secret:'nie wolno kopiować'},limitDzienny:10});assert.doesNotMatch(JSON.stringify(z),/secret/);
});
test('własna kolejność widżetów zachowuje każdy znany blok dokładnie raz',()=>{
 const u=parsujUklad(['kapital','fake','kapital','asystent']);assert.equal(u[0],'kapital');assert.equal(u.length,6);assert.equal(new Set(u).size,6);
});

import {wczytajUstawienia} from '../pwa/src/lib/ustawienia/wczytajUstawienia.ts';
import {zapiszUstawienia} from '../pwa/src/lib/ustawienia/zapiszUstawienia.ts';
test('ustawienia demo i dwóch kont nie przenikają się przez lokalny zapis',()=>{
 const pamiec=new Map<string,string>();const poprzedni=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:(k:string)=>pamiec.get(k)??null,setItem:(k:string,v:string)=>pamiec.set(k,v)}});
 try{const baza=wczytajUstawienia('demo');const a={...baza,kapital:{...baza.kapital,celDochodu:12345}};zapiszUstawienia(a,'demo');assert.equal(wczytajUstawienia('demo').kapital.celDochodu,12345);assert.equal(wczytajUstawienia('konto:a').kapital.celDochodu,50000);zapiszUstawienia(a,'konto:a');assert.equal(wczytajUstawienia('konto:b').kapital.celDochodu,50000);}finally{if(poprzedni)Object.defineProperty(globalThis,'localStorage',poprzedni);else Reflect.deleteProperty(globalThis,'localStorage');}
});
