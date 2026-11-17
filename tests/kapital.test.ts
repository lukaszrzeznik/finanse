import assert from 'node:assert/strict';
import { test } from 'node:test';
import { liczKapital } from '../pwa/src/lib/kapital/liczKapital.ts';
import { parsujProfil } from '../pwa/src/lib/kapital/parsujProfil.ts';
import type { Konto, Transakcja } from '../pwa/src/lib/dane/typy.ts';
const konta: Konto[] = [{uid:'a',nazwa:'Oszczędności',ibanKoniec:'',waluta:'PLN',saldo:100000,saldoData:null},{uid:'eur',nazwa:'EUR',ibanKoniec:'',waluta:'EUR',saldo:100,saldoData:null}];
const t=(id:string,data:string,kwota:number,kontrahent:string):Transakcja=>({id,data,kwota,kontrahent,kontoUid:'a',opis:'',status:'BOOK'});
test('kapitał oddziela salda PLN, aktywa i długi; transfery nie zawyżają wpływów',()=>{
 const profil=parsujProfil({celDochodu:50000,rezerwa:20000,inwestycjeProcent:30,celeProcent:10,pozycje:[{id:'x',nazwa:'Portfel',rodzaj:'inwestycje',wartosc:50000},{id:'d',nazwa:'Kredyt',rodzaj:'dlug',wartosc:10000}]});
 const a=liczKapital([t('1','2026-11-10',25000,'Firma'),t('2','2026-11-12',-5000,'Sklep'),t('3','2026-11-12',-1000,'Oszczędności')],konta,'2026-11',profil);
 assert.equal(a.netto,140000); assert.equal(a.plynne,100000); assert.equal(a.wplywy,25000); assert.equal(a.nadwyzka,20000); assert.equal(a.postepCelu,0.5);
 assert.equal(a.inwestycjePlan,7500); assert.equal(a.celePlan,2500); assert.equal(a.poAlokacji,10000); assert.equal(a.nieprzeliczoneKonta,1);
});
test('brak wpływów nie daje fikcyjnej stopy; ujemny bilans pozostaje ujemny',()=>{
 const a=liczKapital([t('1','2026-11-10',-100,'Sklep')],konta,'2026-11',parsujProfil(null));
 assert.equal(a.stopa,null); assert.equal(a.nadwyzka,-100); assert.equal(a.zrodla.length,0);
});
test('profil odrzuca niepoprawne kwoty i nie pozwala alokować ponad 100 procent',()=>{
 const p=parsujProfil({celDochodu:-1,rezerwa:Infinity,inwestycjeProcent:80,celeProcent:70,pozycje:[{id:'a',nazwa:'X',rodzaj:'inwestycje',wartosc:-1}]});
 assert.equal(p.celDochodu,50000); assert.equal(p.rezerwa,0); assert.equal(p.inwestycjeProcent+p.celeProcent,100); assert.deepEqual(p.pozycje,[]);
});

import { symulujKapital } from '../pwa/src/lib/kapital/symulujKapital.ts';
test('scenariusz sumuje wyłącznie zadane przepływy, także ujemne, bez obietnic zwrotu',()=>{
 assert.equal(symulujKapital(100000,50000,15000,20000,12),500000);
 assert.equal(symulujKapital(10000,1000,2000,0,12),-2000);
});
