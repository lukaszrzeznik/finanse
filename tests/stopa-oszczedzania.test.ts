import assert from 'node:assert/strict';
import { test } from 'node:test';
import { analizaMiesiecy } from '../pwa/src/lib/analiza/analizaMiesiecy.ts';
import { stopaOszczedzania } from '../pwa/src/lib/analiza/stopaOszczedzania.ts';
import { obliczTrendy } from '../pwa/src/lib/alokacja/obliczTrendy.ts';
import type { Konto, Transakcja } from '../pwa/src/lib/dane/typy.ts';

const konta: Konto[] = [{ uid: 'k', nazwa: 'Konto', ibanKoniec: '1', waluta: 'PLN', saldo: 0, saldoData: null }];
let n = 0;
const t = (data: string, kwota: number, kontrahent = 'X'): Transakcja => ({ id: `t${++n}`, kontoUid: 'k', data, kwota, kontrahent, opis: '', status: 'BOOK' });

test('stopa oszczędzania: część wpływów po wydatkach, ujemna przy deficycie, null bez wpływów, dwa miejsca po przecinku', () => {
  assert.equal(stopaOszczedzania(1000, 250), 25);
  assert.equal(stopaOszczedzania(1000, -500), -50);
  assert.equal(stopaOszczedzania(3, 1), 33.33);
  assert.equal(stopaOszczedzania(0, 0), null);
  assert.equal(stopaOszczedzania(0, -300), null);
});

test('trendy: stopa oszczędzania każdego miesiąca z tych samych sum co analiza, null w miesiącu bez wpływów', () => {
  const tr = [t('2026-09-02', 1000), t('2026-09-10', -400), t('2026-10-02', 2000), t('2026-10-10', -2500), t('2026-11-10', -50)];
  const trendy = obliczTrendy(tr, konta, 3);
  assert.deepEqual(trendy.map((x) => x.stopaOszczedzania), [60, -25, null]);
  const analiza = analizaMiesiecy(tr, konta, '2026-09', new Date('2026-12-01T12:00:00Z'));
  assert.equal(trendy[0]?.stopaOszczedzania, analiza.stopaOszczedzania);
});
