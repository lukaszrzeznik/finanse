import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Transakcja } from '../pwa/src/lib/dane/typy.ts';
import { sumaCyklicznych } from '../pwa/src/lib/analiza/sumaCyklicznych.ts';
import { dodajRegule } from '../pwa/src/lib/kategorie/dodajRegule.ts';
import { liczTransakcjeReguly } from '../pwa/src/lib/kategorie/liczTransakcjeReguly.ts';
import { usunRegule } from '../pwa/src/lib/kategorie/usunRegule.ts';

const t = (kontrahent: string, kwota: number): Transakcja => ({ id: `${kontrahent}${kwota}${Math.random()}`, kontoUid: 'a', data: '2026-11-01', kwota, kontrahent, opis: '', status: 'BOOK' });

test('subskrypcje: suma miesięczna i roczna liczy tylko wydatki, bez błędów zmiennoprzecinkowych', () => {
  const s = sumaCyklicznych([
    { kontrahent: 'A', kwota: -49.99, dzien: 1, nastepna: '2026-12-01' },
    { kontrahent: 'B', kwota: -19.9, dzien: 5, nastepna: '2026-12-05' },
    { kontrahent: 'Wpływ', kwota: 500, dzien: 10, nastepna: '2026-12-10' },
  ]);
  assert.equal(s.miesiecznie, 69.89);
  assert.equal(s.rocznie, 838.68);
  assert.deepEqual(sumaCyklicznych([]), { miesiecznie: 0, rocznie: 0 });
});

test('reguły kategorii: liczenie obejmuje wszystkie wydatki kontrahenta (też z ł i wielkimi literami), nie wpływy', () => {
  const r = { kontrahent: 'zabka', kategoria: 'jedzenie' };
  const n = liczTransakcjeReguly([t('ŻABKA', -10), t('Żabka', -5), t('Żabka', 100), t('Biedronka', -20)], r);
  assert.equal(n, 2);
});

test('reguły kategorii: zmiana kategorii zastępuje regułę, usunięcie ją zdejmuje', () => {
  const a = dodajRegule([], 'Żabka', 'jedzenie');
  const b = dodajRegule(a, 'ŻABKA', 'zycie');
  assert.deepEqual(b, [{ kontrahent: 'zabka', kategoria: 'zycie' }]);
  assert.deepEqual(usunRegule(b, 'zabka'), []);
  assert.deepEqual(usunRegule(b, 'inny'), b); // nieznany kontrahent nic nie zmienia
});
