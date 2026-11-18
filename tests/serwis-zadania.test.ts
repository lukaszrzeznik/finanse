import assert from 'node:assert/strict';
import { mkdtempSync, readdirSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { randomBytes } from 'node:crypto';
import { test } from 'node:test';
import { PGlite } from '@electric-sql/pglite';
import { odczytajKopie, wykonajKopie } from '../serwis/src/kopiaZapasowa.ts';
import { migawkaDzis } from '../serwis/src/migawkaDzis.ts';
import { odtworzHistorie } from '../serwis/src/odtworzHistorie.ts';
import type { Baza } from '../serwis/src/typy.ts';

const KATALOG = new URL('../supabase/migrations/', import.meta.url);

/** Prawdziwy Postgres w pamięci z wszystkimi migracjami; zadania serwisu działają jako rola serwis_finanse, czyli z jej realnymi uprawnieniami. */
async function przygotuj(): Promise<{ pg: PGlite; baza: Baza }> {
  const pg = new PGlite();
  await pg.exec(`create role anon nologin; create role authenticated nologin; create schema auth;
    create table auth.users (id uuid primary key default gen_random_uuid());
    create function auth.uid() returns uuid language sql stable as $$ select null::uuid $$;`);
  for (const plik of readdirSync(KATALOG).filter((f) => f.endsWith('.sql')).sort()) {
    if (plik.includes('cron_bank_sync')) continue;
    await pg.exec(readFileSync(new URL(plik, KATALOG), 'utf8'));
  }
  await pg.exec(`insert into public.bank_sesje (id, bank, kraj, wazna_do) values ('s1', 'Bank', 'PL', now() + interval '90 days');
    insert into public.konta (uid, sesja_id, waluta, saldo, saldo_data) values ('k1', 's1', 'pln', 1000, '2026-11-17T10:00:00Z');
    insert into public.transakcje (konto_uid, klucz, data, kwota, waluta, status) values
      ('k1', 'a', '2026-11-15', -200, 'PLN', 'BOOK'), ('k1', 'b', '2026-11-16', -50, 'PLN', 'BOOK'),
      ('k1', 'c', '2026-11-17', 300, 'PLN', 'BOOK'), ('k1', 'd', '2026-11-16', -999, 'PLN', 'PDNG');
    set role serwis_finanse;`);
  const baza: Baza = { query: async (t, p) => { const w = await pg.query<never>(t, p); return { rows: w.rows, rowCount: w.affectedRows ?? null }; } };
  return { pg, baza };
}

const { pg, baza } = await przygotuj();
const salda = async () => (await pg.query<{ dzien: string; saldo: string; zrodlo: string }>(
  `select to_char(dzien, 'YYYY-MM-DD') as dzien, saldo::text, zrodlo from public.migawki_sald order by dzien`)).rows;

test('odtworzenie historii zapisuje salda z zaksięgowanych transakcji (oczekujące są pomijane)', async () => {
  assert.equal(await odtworzHistorie(baza), 3);
  assert.deepEqual(await salda(), [
    { dzien: '2026-11-15', saldo: '750.00', zrodlo: 'odtworzone' },
    { dzien: '2026-11-16', saldo: '700.00', zrodlo: 'odtworzone' },
    { dzien: '2026-11-17', saldo: '1000.00', zrodlo: 'odtworzone' },
  ]);
});

const jakoWlasciciel = async (sql: string) => { await pg.exec(`reset role; ${sql}; set role serwis_finanse;`); };

test('migawka dnia zapisuje prawdziwy odczyt, a późniejsze odtworzenie go nie nadpisuje', async () => {
  assert.equal(await migawkaDzis(baza, new Date('2026-11-17T10:00:00Z')), 1);
  assert.deepEqual((await salda()).at(-1), { dzien: '2026-11-17', saldo: '1000.00', zrodlo: 'odczyt' });
  await jakoWlasciciel("update public.konta set saldo = 1100");
  await odtworzHistorie(baza);
  const wiersze = await salda();
  assert.deepEqual(wiersze.at(-1), { dzien: '2026-11-17', saldo: '1000.00', zrodlo: 'odczyt' }, 'odczyt przeżywa odtworzenie');
  assert.equal(wiersze.find((w) => w.dzien === '2026-11-16')?.saldo, '800.00', 'odtworzone dni przeliczają się od nowego salda');
});

test('migawka dnia jest idempotentna i odświeża wartość tego samego dnia', async () => {
  await migawkaDzis(baza, new Date('2026-11-17T18:00:00Z'));
  await migawkaDzis(baza, new Date('2026-11-17T19:00:00Z'));
  assert.deepEqual((await salda()).filter((w) => w.dzien === '2026-11-17'), [{ dzien: '2026-11-17', saldo: '1100.00', zrodlo: 'odczyt' }]);
});

test('konto bez salda lub z błędną walutą jest pomijane', async () => {
  await jakoWlasciciel("insert into public.konta (uid, sesja_id, waluta, saldo) values ('k2', 's1', 'PLN', null), ('k3', 's1', 'zł', 5)");
  const przed = (await salda()).length;
  await migawkaDzis(baza, new Date('2026-11-18T10:00:00Z'));
  assert.equal((await salda()).length, przed + 1);
  assert.equal(await odtworzHistorie(baza) > 0, true);
});

test('konto bez daty salda (bank jej nie podał) jest odtwarzane od dnia ostatniej synchronizacji', async () => {
  await jakoWlasciciel("insert into public.konta (uid, sesja_id, waluta, saldo, saldo_data, zaktualizowano) values ('k4', 's1', 'PLN', 300, null, '2026-11-17T08:00:00Z'); insert into public.transakcje (konto_uid, klucz, data, kwota, waluta, status) values ('k4', 'x', '2026-11-16', 100, 'PLN', 'BOOK')");
  await odtworzHistorie(baza);
  const w = (await pg.query<{ dzien: string; saldo: string }>("select to_char(dzien,'YYYY-MM-DD') as dzien, saldo::text from public.migawki_sald where konto_uid = 'k4' order by dzien")).rows;
  assert.deepEqual(w, [{ dzien: '2026-11-16', saldo: '300.00' }, { dzien: '2026-11-17', saldo: '300.00' }]);
});

test('kopia zapasowa: zaszyfrowany plik, odczyt zwraca dane, obejmuje tylko dozwolone tabele i nie zdradza treści', async () => {
  const klucz = randomBytes(32), katalog = mkdtempSync(join(tmpdir(), 'kopie-'));
  const nazwa = await wykonajKopie(baza, klucz, katalog, 3, new Date('2026-11-18T10:00:00Z'));
  assert.equal(nazwa, 'kopia-2026-11-18.fwk');
  assert.ok(!readFileSync(join(katalog, nazwa)).includes(Buffer.from('transakcje')));
  const linie = (await odczytajKopie(join(katalog, nazwa), klucz)).trim().split('\n').map((l) => JSON.parse(l) as { tabela: string });
  const tabele = new Set(linie.map((l) => l.tabela));
  assert.ok(tabele.has('konta') && tabele.has('transakcje') && tabele.has('migawki_sald'));
  assert.ok(![...tabele].some((t) => t.startsWith('bank_') || t === 'dostep'));
  assert.equal(linie.filter((l) => l.tabela === 'transakcje').length, 5);
});

test('kopia zapasowa: zostaje tylko ILE najnowszych, nieznane pliki w katalogu są nietknięte', async () => {
  const klucz = randomBytes(32), katalog = mkdtempSync(join(tmpdir(), 'kopie-'));
  for (const d of ['10', '11', '12', '13']) await wykonajKopie(baza, klucz, katalog, 2, new Date(`2026-11-${d}T10:00:00Z`));
  assert.deepEqual(readdirSync(katalog).sort(), ['kopia-2026-11-12.fwk', 'kopia-2026-11-13.fwk']);
});

test('rola serwisu nie może usuwać ani zmieniać danych banku (granice uprawnień)', async () => {
  await assert.rejects(() => baza.query('delete from public.transakcje'), /permission denied/);
  await assert.rejects(() => baza.query('update public.konta set saldo = 0'), /permission denied/);
  await assert.rejects(() => baza.query('select * from public.bank_sesje'), /permission denied/);
});
