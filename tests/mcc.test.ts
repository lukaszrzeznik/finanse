import assert from 'node:assert/strict';
import { test } from 'node:test';
import { doTransakcji } from '../pwa/src/lib/dane/doTransakcji.ts';
import type { Konto, Transakcja } from '../pwa/src/lib/dane/typy.ts';
import { KATEGORIE_DOMYSLNE } from '../pwa/src/lib/kategorie/domyslne.ts';
import { podpowiedzZMcc } from '../pwa/src/lib/kategorie/podpowiedzZMcc.ts';
import { rozstrzygnij } from '../pwa/src/lib/kategorie/rozstrzygnij.ts';
import { parsujMcc, parsujStroneTransakcji } from '../supabase/functions/_shared/eb-parse.ts';

const konta: Konto[] = [{ uid: 'k', nazwa: 'Konto', ibanKoniec: '1', waluta: 'PLN', saldo: 0, saldoData: null }];
const kat = [...KATEGORIE_DOMYSLNE.filter((k) => k.id !== 'sauna-i-wellness'), { id: 'sauna-i-wellness', nazwa: 'Sauna i wellness', slowa: [] }];
let n = 0;
const karta = (sklep: string, mcc?: string): Transakcja => ({ id: `t${++n}`, kontoUid: 'k', data: '2026-11-10', kwota: -20, kontrahent: '', opis: `${sklep}  RZESZOW POL 2026-11-10`, status: 'BOOK', ...(mcc ? { mcc } : {}) });

test('parsujMcc: cztery cyfry jako tekst lub liczba, zera wiodące dopisane, śmieci to brak', () => {
  assert.equal(parsujMcc('5812'), '5812');
  assert.equal(parsujMcc(5812), '5812');
  assert.equal(parsujMcc('812'), '0812');
  assert.equal(parsujMcc(' 5411 '), '5411');
  for (const zle of ['abcd', '', '0', 0, '58123', 58.5, null, undefined, {}, []]) assert.equal(parsujMcc(zle), null, `${JSON.stringify(zle)} nie jest MCC`);
});

test('parser banku: transakcja z merchant_category_code ma mcc, bez pola mcc to null', () => {
  const z = parsujStroneTransakcji({ transactions: [
    { transaction_amount: { amount: '10', currency: 'PLN' }, booking_date: '2026-11-10', merchant_category_code: '5812' },
    { transaction_amount: { amount: '5', currency: 'PLN' }, booking_date: '2026-11-10' },
    { transaction_amount: { amount: '7', currency: 'PLN' }, booking_date: '2026-11-10', merchant_category_code: 'brak' },
  ] });
  assert.deepEqual(z.transakcje.map((t) => t.mcc), ['5812', null, null]);
});

test('aplikacja: mcc z bazy trafia do transakcji tylko gdy to cztery cyfry', () => {
  const baza = { id: '1', konto_uid: 'k', data: '2026-11-10', kwota: -5, kontrahent: 'X', opis: '', status: 'BOOK' };
  assert.equal(doTransakcji({ ...baza, mcc: '5812' })?.mcc, '5812');
  assert.equal(doTransakcji({ ...baza, mcc: null })?.mcc, undefined);
  assert.equal(doTransakcji({ ...baza, mcc: '58' })?.mcc, undefined);
});

test('podpowiedź z MCC: kod z listy, kod z zakresu (linie lotnicze), nieznany kod i zły format', () => {
  assert.equal(podpowiedzZMcc('5812', kat)?.kategoria, 'restauracje');
  assert.match(podpowiedzZMcc('5812', kat)?.powod ?? '', /MCC 5812/);
  assert.equal(podpowiedzZMcc('3010', kat)?.kategoria, 'podroze');
  assert.equal(podpowiedzZMcc('9999', kat), null);
  for (const zly of ['', '58', 'abcd', null, undefined]) assert.equal(podpowiedzZMcc(zly, kat), null);
});

test('podpowiedź z MCC: kategorii spoza ustawień użytkownika nie podpowiada', () => {
  assert.equal(podpowiedzZMcc('7298', kat.filter((k) => k.id !== 'sauna-i-wellness')), null);
  assert.equal(podpowiedzZMcc('7298', kat)?.kategoria, 'sauna-i-wellness');
});

test('rozstrzyganie: nieznana nazwa z kodem MCC dostaje podpowiedź z kodem, bez MCC zostaje bez podpowiedzi', () => {
  const z = rozstrzygnij([karta('ZUPEŁNIE NIEZNANY PUNKT', '5812')], konta, kat, []);
  assert.equal(z.nieznane[0]?.kategoria, 'restauracje');
  assert.match(z.nieznane[0]?.powod ?? '', /MCC 5812/);
  assert.deepEqual(z.auto, []);
  assert.equal(rozstrzygnij([karta('ZUPEŁNIE NIEZNANY PUNKT')], konta, kat, []).nieznane[0]?.kategoria, null);
});

test('rozstrzyganie: kod MCC z banku wygrywa z odgadnięciem po nazwie, a reguła użytkownika z obiema', () => {
  const t = karta('TB GASTRO', '5411'); // nazwa sugeruje restaurację, bank mówi: sklep spożywczy
  assert.equal(rozstrzygnij([t], konta, kat, []).nieznane[0]?.kategoria, 'jedzenie');
  assert.equal(rozstrzygnij([t], konta, kat, [{ kontrahent: 'tb gastro', kategoria: 'inne' }]).nieznane.length, 0);
});
