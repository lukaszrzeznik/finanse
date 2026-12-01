import assert from 'node:assert/strict';
import { test } from 'node:test';
import { doTransakcji } from '../pwa/src/lib/dane/doTransakcji.ts';
import { nowychTransakcji } from '../pwa/src/lib/format/liczbaTransakcji.ts';
import { parsujSesje, parsujStroneTransakcji } from '../supabase/functions/_shared/eb-parse.ts';
import { czyOdPoprawne } from '../supabase/functions/_shared/sync.ts';
import { naglowkiOdpowiedzi, naglowkiPsu } from '../supabase/functions/_shared/uzytkownik.ts';

const zadanie = (naglowki: Record<string, string>): Request => new Request('https://x.test/zgraj', { method: 'POST', headers: naglowki });
const dzis = new Date().toISOString().slice(0, 10);
const dniTemu = (n: number): string => new Date(Date.now() - n * 86400e3).toISOString().slice(0, 10);

test('parser banku: wszystkie trzy daty (księgowania, transakcji, waluty) i identification_hash konta', () => {
  const strona = parsujStroneTransakcji({ transactions: [{ transaction_amount: { amount: '10.00', currency: 'PLN' }, credit_debit_indicator: 'DBIT', booking_date: '2026-11-17', transaction_date: '2026-11-15', value_date: '2026-11-17', entry_reference: 'a1', status: 'BOOK' }] });
  assert.deepEqual([strona.transakcje[0]?.data, strona.transakcje[0]?.dataTransakcji, strona.transakcje[0]?.dataWaluty], ['2026-11-17', '2026-11-15', '2026-11-17']);
  const bez = parsujStroneTransakcji({ transactions: [{ transaction_amount: { amount: '1', currency: 'PLN' }, booking_date: '2026-11-17' }] });
  assert.deepEqual([bez.transakcje[0]?.dataTransakcji, bez.transakcje[0]?.dataWaluty], [null, null]);
  const sesja = parsujSesje({ session_id: 's', aspsp: { name: 'B', country: 'PL' }, access: { valid_until: '2027-05-01T00:00:00Z' }, accounts: [{ uid: 'u1', identification_hash: 'h1', account_id: { iban: 'PL00000000000000000000009999' } }] });
  assert.equal(sesja?.konta[0]?.identificationHash, 'h1');
});

test('aplikacja: daty z bazy trafiają do transakcji tylko gdy są, a status i data księgowania zostają', () => {
  const t = doTransakcji({ id: '1', konto_uid: 'k', data: '2026-11-17', data_transakcji: '2026-11-15', data_waluty: null, kwota: -5, kontrahent: null, opis: 'x', status: 'BOOK' });
  assert.deepEqual([t?.data, t?.dataTransakcji, t?.dataWaluty], ['2026-11-17', '2026-11-15', undefined]);
});

test('nagłówki PSU: IP z Cloudflare albo pierwszy z X-Forwarded-For, przeglądarka przycięta; śmieci i brak dają null', () => {
  assert.deepEqual(naglowkiPsu(zadanie({ 'cf-connecting-ip': '91.196.10.50', 'user-agent': 'Mozilla/5.0' })), { ip: '91.196.10.50', userAgent: 'Mozilla/5.0' });
  assert.equal(naglowkiPsu(zadanie({ 'x-forwarded-for': '2001:db8::1, 10.0.0.1' })).ip, '2001:db8::1');
  assert.equal(naglowkiPsu(zadanie({ 'x-forwarded-for': 'nie-ip!' })).ip, null);
  assert.equal(naglowkiPsu(zadanie({ 'user-agent': 'a'.repeat(500) })).userAgent?.length, 300);
  assert.deepEqual(naglowkiPsu(zadanie({})), { ip: null, userAgent: null });
});

test('CORS funkcji z aplikacji: dozwolony adres dostaje nagłówki, obcy null, żądanie bez Origin przechodzi', () => {
  Object.assign(globalThis, { Deno: { env: { get: (k: string) => (k === 'APP_ORIGINS' ? 'https://a.test, https://b.test' : undefined) } } });
  assert.equal(naglowkiOdpowiedzi(zadanie({ origin: 'https://a.test' }))?.['Access-Control-Allow-Origin'], 'https://a.test');
  assert.equal(naglowkiOdpowiedzi(zadanie({ origin: 'https://zly.test' })), null);
  assert.ok(naglowkiOdpowiedzi(zadanie({})) !== null);
});

test('data początkowa ręcznego zgrania: tylko RRRR-MM-DD z ostatnich 90 dni i nie z przyszłości', () => {
  assert.equal(czyOdPoprawne(dniTemu(10)), true);
  assert.equal(czyOdPoprawne(dzis), true);
  assert.equal(czyOdPoprawne(dniTemu(120)), false);
  assert.equal(czyOdPoprawne(new Date(Date.now() + 2 * 86400e3).toISOString().slice(0, 10)), false);
  assert.equal(czyOdPoprawne('2026-13-99x'), false);
  assert.equal(czyOdPoprawne(5), false);
});

test('odmiana "nowa transakcja"', () => {
  assert.deepEqual([1, 2, 5, 12, 22, 25].map(nowychTransakcji), ['1 nowa transakcja', '2 nowe transakcje', '5 nowych transakcji', '12 nowych transakcji', '22 nowe transakcje', '25 nowych transakcji']);
});

// Atrapa klienta bazy: tylko łańcuch używany przez zarezerwuj (select/eq/gt/order, insert/select/single).
type WierszLogu = { czas: string; zrodlo: string };
function atrapaBazy(wiersze: WierszLogu[]) {
  const wstawione: object[] = [];
  const zapytanie = (dane: WierszLogu[]) => {
    const q = { eq: (_k: string, v: string) => zapytanie(dane.filter((w) => w.zrodlo === v)), gt: () => zapytanie(dane), order: () => Promise.resolve({ data: dane, error: null }) };
    return q;
  };
  const db = { from: () => ({ select: () => zapytanie(wiersze), insert: (w: object) => { wstawione.push(w); return { select: () => ({ single: () => Promise.resolve({ data: { id: 7 }, error: null }) }) }; } }) };
  return { db, wstawione };
}
const temu = (sek: number): string => new Date(Date.now() - sek * 1000).toISOString();

test('rezerwacja odczytu: cron i ręczne Zgraj mają osobne limity i odstępy', async () => {
  const { zarezerwuj } = await import('../supabase/functions/_shared/sync.ts');
  const cron4 = [0, 1, 2, 3].map((i) => ({ czas: temu(7 * 3600 + i * 3600), zrodlo: 'cron' }));
  const reczne = Array.from({ length: 10 }, (_, i) => ({ czas: temu(60 + i * 60), zrodlo: 'reczny' }));
  // Cztery odczyty crona w dobie blokują cron, ale nie ręczne Zgraj.
  const a = atrapaBazy([...cron4, ...reczne.slice(0, 1)]);
  assert.deepEqual(await zarezerwuj(a.db as never, 'cron'), { blad: 'Limit 4 odczytów na dobę' });
  assert.deepEqual(await zarezerwuj(a.db as never, 'reczny'), { id: 7 });
  assert.deepEqual(a.wstawione, [{ wynik: 'start', zrodlo: 'reczny' }]);
  // Ręczne odczyty nie zajmują budżetu crona.
  const b = atrapaBazy(reczne);
  assert.deepEqual(await zarezerwuj(b.db as never, 'cron'), { id: 7 });
  // Odstęp: cron 6 h, ręczne 20 s.
  assert.match((await zarezerwuj(atrapaBazy([{ czas: temu(3600), zrodlo: 'cron' }]).db as never, 'cron') as { blad: string }).blad, /co 6 godzin/);
  assert.match((await zarezerwuj(atrapaBazy([{ czas: temu(5), zrodlo: 'reczny' }]).db as never, 'reczny') as { blad: string }).blad, /poczekaj chwilę/);
  assert.deepEqual(await zarezerwuj(atrapaBazy([{ czas: temu(40), zrodlo: 'reczny' }]).db as never, 'reczny'), { id: 7 });
  // Limit dobowy ręcznych.
  const duzo = Array.from({ length: 30 }, (_, i) => ({ czas: temu(100 + i * 60), zrodlo: 'reczny' }));
  assert.deepEqual(await zarezerwuj(atrapaBazy(duzo).db as never, 'reczny'), { blad: 'Za dużo ręcznych odczytów dzisiaj' });
});

test('ponowna zgoda: nowe uid konta dopasowane do istniejącego po identification_hash, a bez hasha po IBAN i walucie tylko gdy jednoznaczne', async () => {
  const { znajdzStareKonto } = await import('../supabase/functions/_shared/konta.ts');
  const nowe = (uid: string, hash: string | null, iban: string | null = '9999') => ({ uid, identificationHash: hash, ibanKoniec: iban, nazwa: null, waluta: 'PLN' });
  const stare = [{ uid: 'a', identificationHash: 'H1', ibanKoniec: '1111', waluta: 'PLN' }, { uid: 'b', identificationHash: null, ibanKoniec: '2222', waluta: 'PLN' }];
  assert.equal(znajdzStareKonto(nowe('n1', 'H1'), stare), 'a');
  assert.equal(znajdzStareKonto(nowe('n2', 'H-inny', '2222'), stare), 'b');
  assert.equal(znajdzStareKonto(nowe('n3', null, '2222'), stare), 'b');
  assert.equal(znajdzStareKonto(nowe('n4', null, '3333'), stare), null);
  assert.equal(znajdzStareKonto(nowe('a', 'H1'), stare), null);
  assert.equal(znajdzStareKonto(nowe('n5', 'H1'), stare, new Set(['a'])), null);
  const dwa = [...stare, { uid: 'c', identificationHash: null, ibanKoniec: '2222', waluta: 'PLN' }];
  assert.equal(znajdzStareKonto(nowe('n6', null, '2222'), dwa), null);
  assert.equal(znajdzStareKonto(nowe('n7', null, '2222'), [{ uid: 'd', identificationHash: null, ibanKoniec: '2222', waluta: 'EUR' }]), null);
});

test('parser sesji: identification_hash także z accounts_data (gdy accounts to same uid)', async () => {
  const { parsujSesje } = await import('../supabase/functions/_shared/eb-parse.ts');
  const s = parsujSesje({ session_id: 's', aspsp: { name: 'B', country: 'PL' }, access: { valid_until: '2027-05-01T00:00:00Z' }, accounts: ['u1', 'u2'], accounts_data: [{ uid: 'u1', identification_hash: 'H1' }] });
  assert.deepEqual(s?.konta.map((k) => [k.uid, k.identificationHash]), [['u1', 'H1'], ['u2', null]]);
});
