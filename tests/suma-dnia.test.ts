import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Konto, Transakcja } from '../pwa/src/lib/dane/typy.ts';
import { sumaDnia } from '../pwa/src/lib/transakcje/sumaDnia.ts';

const konta: Konto[] = [{ uid: 'a', nazwa: 'Konto', ibanKoniec: '1', waluta: 'PLN', saldo: 0, saldoData: null }, { uid: 'e', nazwa: 'EUR', ibanKoniec: '2', waluta: 'EUR', saldo: 0, saldoData: null }];
const t = (kwota: number, nad: Partial<Transakcja> = {}): Transakcja => ({ id: `${kwota}`, kontoUid: 'a', data: '2026-11-17', kwota, kontrahent: 'Sklep', opis: '', status: 'BOOK', ...nad });

test('suma dnia dodaje wpływy i wydatki bez błędów zaokrągleń', () => {
  assert.equal(sumaDnia([t(-0.1), t(-0.2), t(1)], konta), 0.7);
});

test('suma dnia pomija transakcje w obcych walutach, a gdy nic nie zostaje, zwraca null', () => {
  assert.equal(sumaDnia([t(-10), t(-99, { kontoUid: 'e' })], konta), -10);
  assert.equal(sumaDnia([t(-99, { kontoUid: 'e' })], konta), null);
  assert.equal(sumaDnia([], konta), null);
});
