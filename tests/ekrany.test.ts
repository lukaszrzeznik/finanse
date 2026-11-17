import assert from 'node:assert/strict';
import { test } from 'node:test';
import { analizaMiesiecy } from '../pwa/src/lib/analiza/analizaMiesiecy.ts';
import { filtrujTransakcje } from '../pwa/src/lib/transakcje/filtrujTransakcje.ts';
import { KATEGORIE_DOMYSLNE } from '../pwa/src/lib/kategorie/domyslne.ts';
import type { Konto, Transakcja } from '../pwa/src/lib/dane/typy.ts';
const konta: Konto[] = [{ uid: 'a', nazwa: 'Oszczędności', ibanKoniec: '', waluta: 'PLN', saldo: 1000, saldoData: null }];
const t = (id: string, data: string, kwota: number, kontrahent: string): Transakcja => ({ id, data, kwota, kontrahent, kontoUid: 'a', opis: '', status: 'BOOK' });

test('analiza porównuje ten sam fragment miesiąca, pomija transfery i sumuje w groszach', () => {
 const lista = [t('1','2026-11-01',1000,'Firma'),t('2','2026-11-02',-100.10,'Lidl'),t('3','2026-11-03',-0.20,'Lidl'),t('4','2026-10-02',-50,'Lidl'),t('5','2026-10-28',-1000,'Lidl'),t('6','2026-11-03',-500,'Oszczędności')];
 const a = analizaMiesiecy(lista,konta,'2026-11',new Date(2026,10,16));
 assert.equal(a.miesiace.length,6);
 assert.equal(a.miesiace[0]?.miesiac,'2026-06');
 assert.equal(a.biezacy.wydatki,-100.30);
 assert.equal(a.poprzedni.wydatki,-50);
 assert.equal(a.zmianaProcent,100.6);
 assert.equal(a.stopaOszczedzania,89.97);
});
test('analiza bez dochodu i bez poprzedniej bazy nie wymyśla procentów', () => {
 const a = analizaMiesiecy([t('1','2026-11-02',-100,'Lidl')],konta,'2026-11',new Date(2026,10,16));
 assert.equal(a.zmianaProcent,null);
 assert.equal(a.stopaOszczedzania,null);
});
test('analiza zamkniętego miesiąca porównuje pełne miesiące przez przełom roku', () => {
 const a = analizaMiesiecy([t('1','2026-01-31',-50,'Lidl'),t('2','2025-12-31',-100,'Lidl')],konta,'2026-01',new Date(2026,10,16));
 assert.equal(a.poprzedni.wydatki,-100);
 assert.equal(a.zmianaProcent,-50);
 assert.equal(a.miesiace[0]?.miesiac,'2025-08');
});
test('filtry łączą wyszukiwanie bez ogonków, kierunek, konto i kategorię', () => {
 const lista = [t('1','2026-11-02',-10,'Żabka'),t('2','2026-11-02',10,'Żabka'),{...t('3','2026-11-02',-10,'Żabka'),kontoUid:'b'}];
 assert.deepEqual(filtrujTransakcje(lista,konta,KATEGORIE_DOMYSLNE,[],{szukaj:'zab',rodzaj:'wydatki',konto:'a',kategoria:'jedzenie'}).map(x=>x.id),['1']);
});
test('przelewy własne nie pojawiają się w filtrze wpływów ani wydatków', () => {
 const lista = [t('1','2026-11-02',-10,'Oszczędności')];
 assert.equal(filtrujTransakcje(lista,konta,KATEGORIE_DOMYSLNE,[],{szukaj:'',rodzaj:'wydatki',konto:'',kategoria:''}).length,0);
 assert.equal(filtrujTransakcje(lista,konta,KATEGORIE_DOMYSLNE,[],{szukaj:'',rodzaj:'transfery',konto:'',kategoria:''}).length,1);
});

test('wyszukiwanie kwoty przyjmuje polski przecinek, kropkę, grosze i separatory tysięcy', () => {
 const lista = [t('1','2026-11-02',-55.9,'Sklep'),t('2','2026-11-02',-1234.5,'Sklep')];
 for (const szukaj of ['55,90','55.90','-55,90 zł']) assert.deepEqual(filtrujTransakcje(lista,konta,KATEGORIE_DOMYSLNE,[],{szukaj,rodzaj:'',konto:'',kategoria:''}).map(x=>x.id),['1']);
 assert.deepEqual(filtrujTransakcje(lista,konta,KATEGORIE_DOMYSLNE,[],{szukaj:'1 234,50',rodzaj:'',konto:'',kategoria:''}).map(x=>x.id),['2']);
});
