import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { PGlite } from '@electric-sql/pglite';

const KATALOG = new URL('../supabase/migrations/', import.meta.url);
const AUDYT = new URL('../supabase/tests/audit.sql', import.meta.url);
const UZYTKOWNIK = '11111111-1111-4111-8111-111111111111';
const OBCY = '22222222-2222-4222-8222-222222222222';

/** Prawdziwy Postgres w pamięci (WASM) z atrapami tego, co daje Supabase (auth.uid, role anon i authenticated). pg_cron i Vault są pominięte. */
async function przygotuj(): Promise<PGlite> {
  const db = new PGlite();
  await db.exec(`create role anon nologin; create role authenticated nologin; create schema auth;
    create table auth.users (id uuid primary key default gen_random_uuid());
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;`);
  for (const plik of readdirSync(KATALOG).filter((f) => f.endsWith('.sql')).sort()) {
    if (plik.includes('cron_bank_sync')) continue;
    await db.exec(readFileSync(new URL(plik, KATALOG), 'utf8'));
  }
  await db.exec(`insert into auth.users (id) values ('${UZYTKOWNIK}'), ('${OBCY}');
    insert into public.dostep (user_id) values ('${UZYTKOWNIK}');
    insert into public.bank_sesje (id, bank, kraj, wazna_do) values ('s1', 'Bank', 'PL', now() + interval '90 days');
    insert into public.konta (uid, sesja_id, waluta, saldo) values ('k1', 's1', 'PLN', 1000);
    insert into public.migawki_sald (konto_uid, dzien, saldo, waluta, zrodlo) values ('k1', '2026-11-16', 900, 'PLN', 'odczyt');`);
  return db;
}

const db = await przygotuj();
const jako = async (rola: string, uid: string | null, sql: string): Promise<unknown[]> => {
  await db.exec(`set role ${rola}; select set_config('request.jwt.claim.sub', '${uid ?? ''}', false);`);
  try { return (await db.query(sql)).rows; } finally { await db.exec('reset role'); }
};
const odmowa = async (rola: string, uid: string | null, sql: string): Promise<boolean> => {
  try { await jako(rola, uid, sql); return false; } catch (e) { return /permission denied|row-level security|violates/i.test(String(e)); }
};

test('wszystkie migracje przechodzą po kolei, a audyt uprawnień zwraca 0 wierszy', async () => {
  const wynik = await db.query(readFileSync(AUDYT, 'utf8'));
  assert.deepEqual(wynik.rows, []);
});

test('migawki sald: użytkownik z listy dostępu czyta, ale nie może wstawiać, zmieniać ani usuwać', async () => {
  assert.equal((await jako('authenticated', UZYTKOWNIK, 'select * from public.migawki_sald')).length, 1);
  assert.ok(await odmowa('authenticated', UZYTKOWNIK, "insert into public.migawki_sald values ('k1', '2026-11-17', 1, 'PLN', 'odczyt')"));
  assert.ok(await odmowa('authenticated', UZYTKOWNIK, "update public.migawki_sald set saldo = 1"));
  assert.ok(await odmowa('authenticated', UZYTKOWNIK, 'delete from public.migawki_sald'));
});

test('migawki sald: zalogowany spoza listy dostępu nie widzi niczego, a anon nie ma dostępu', async () => {
  assert.equal((await jako('authenticated', OBCY, 'select * from public.migawki_sald')).length, 0);
  assert.ok(await odmowa('anon', null, 'select * from public.migawki_sald'));
});

test('serwis_finanse: może zapisywać migawki (także nadpisać przez upsert) i czytać dane do kopii zapasowej', async () => {
  await jako('serwis_finanse', null, "insert into public.migawki_sald values ('k1', '2026-11-17', 1100, 'PLN', 'odczyt') on conflict (konto_uid, dzien) do update set saldo = excluded.saldo");
  await jako('serwis_finanse', null, "insert into public.migawki_sald values ('k1', '2026-11-17', 1150, 'PLN', 'odczyt') on conflict (konto_uid, dzien) do update set saldo = excluded.saldo");
  const wiersze = await jako('serwis_finanse', null, "select saldo from public.migawki_sald where dzien = '2026-11-17'");
  assert.equal(String((wiersze[0] as { saldo: string }).saldo), '1150.00');
  for (const tabela of ['konta', 'transakcje', 'pozycje_reczne', 'budzety_kategorii', 'ustawienia_aplikacji']) {
    await jako('serwis_finanse', null, `select count(*) from public.${tabela}`);
  }
});

test('serwis_finanse: nie usuwa, nie zmienia danych banku i nie czyta list dostępu ani sesji bankowych', async () => {
  assert.ok(await odmowa('serwis_finanse', null, 'delete from public.migawki_sald'));
  assert.ok(await odmowa('serwis_finanse', null, "insert into public.transakcje (konto_uid, klucz, data, kwota, waluta, status) values ('k1', 'x', '2026-11-17', 1, 'PLN', 'BOOK')"));
  assert.ok(await odmowa('serwis_finanse', null, 'update public.konta set saldo = 0'));
  assert.ok(await odmowa('serwis_finanse', null, 'select * from public.dostep'));
  assert.ok(await odmowa('serwis_finanse', null, 'select * from public.bank_sesje'));
});

test('migawka waluty musi mieć trzy litery, a źródło tylko "odczyt" lub "odtworzone"', async () => {
  await assert.rejects(db.exec("insert into public.migawki_sald values ('k1', '2026-11-18', 1, 'PL', 'odczyt')"));
  await assert.rejects(db.exec("insert into public.migawki_sald values ('k1', '2026-11-18', 1, 'PLN', 'zgadnięte')"));
});

test('stan_synchronizacji: użytkownik z listy dostępu dostaje tylko daty i statusy, obcy nic, anon nie może wywołać', async () => {
  await db.exec("insert into public.bank_sync_log (czas, wynik) values ('2026-11-17T06:05:00Z', 'ok'), ('2026-11-17T13:00:00Z', 'blad')");
  const wiersze = await jako('authenticated', UZYTKOWNIK, 'select * from public.stan_synchronizacji()');
  assert.equal(wiersze.length, 1);
  const w = wiersze[0] as { ostatni_odczyt: Date; ostatni_wynik: string; zgoda_do: Date };
  assert.equal(new Date(w.ostatni_odczyt).toISOString(), '2026-11-17T06:05:00.000Z'); // ostatni UDANY odczyt
  assert.equal(w.ostatni_wynik, 'blad'); // wynik ostatniej próby
  assert.ok(new Date(w.zgoda_do).getTime() > Date.now());
  assert.deepEqual(Object.keys(w).sort(), ['ostatni_odczyt', 'ostatni_wynik', 'zgoda_do']);
  assert.equal((await jako('authenticated', OBCY, 'select * from public.stan_synchronizacji()')).length, 0);
  assert.ok(await odmowa('anon', null, 'select * from public.stan_synchronizacji()'));
});

test('stan_synchronizacji nie otwiera tabel źródłowych: bezpośredni odczyt dziennika i sesji nadal zabroniony', async () => {
  assert.ok(await odmowa('authenticated', UZYTKOWNIK, 'select * from public.bank_sync_log'));
  assert.ok(await odmowa('authenticated', UZYTKOWNIK, 'select * from public.bank_sesje'));
});

test('kolumna mcc przyjmuje cztery cyfry albo null, resztę odrzuca', async () => {
  let licznik = 0;
  const wstaw = (mcc: string) => db.exec(`insert into public.transakcje (konto_uid, klucz, data, kwota, waluta, status, mcc) values ('k1', 'mcc-${String(++licznik)}', '2026-11-17', -1, 'PLN', 'BOOK', ${mcc})`);
  await wstaw("'5812'");
  await wstaw('null');
  for (const zly of ["'58'", "'abcd'", "'58123'", "''"]) await assert.rejects(wstaw(zly), `${zly} nie jest MCC`);
});
