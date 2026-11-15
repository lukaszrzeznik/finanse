// Logika synchronizacji: salda i transakcje dla kont z aktywnej sesji. Limit PSD2 bez udziału użytkownika: 4 odczyty na dobę.
import type { SupabaseClient } from 'npm:@supabase/supabase-js@2.118.0';
import { pobierzSaldo, pobierzTransakcje, type Poswiadczenia } from '../_shared/eb.ts';
import { lista, tekst, wObiekcie } from '../_shared/guardy.ts';
import { nadajKlucze } from '../_shared/klucz.ts';

const LIMIT_DOBA = 4;
const MIN_ODSTEP_GODZIN = 6;
const HISTORIA_DNI = 90;
const NAKLADKA_DNI = 7;
const MAX_STRON = 20;

const dniWstecz = (dni: number): string => new Date(Date.now() - dni * 86400e3).toISOString().slice(0, 10);

export async function ograniczenie(db: SupabaseClient): Promise<string | null> {
  const { data } = await db.from('bank_sync_log').select('czas').eq('wynik', 'ok').gt('czas', new Date(Date.now() - 86400e3).toISOString()).order('czas', { ascending: false });
  const czasy = lista(data).map((w) => tekst(wObiekcie(w, 'czas'))).filter((c): c is string => c !== null);
  if (czasy.length >= LIMIT_DOBA) return 'Limit 4 odczytów na dobę';
  const ostatni = czasy[0];
  if (ostatni !== undefined && Date.now() - Date.parse(ostatni) < MIN_ODSTEP_GODZIN * 3600e3) return 'Za wcześnie: odczyt najwyżej co 6 godzin';
  return null;
}

async function odKiedy(db: SupabaseClient, uid: string): Promise<string> {
  const { data } = await db.from('transakcje').select('data').eq('konto_uid', uid).order('data', { ascending: false }).limit(1);
  const ostatnia = tekst(wObiekcie(lista(data)[0], 'data'));
  return ostatnia === null ? dniWstecz(HISTORIA_DNI) : new Date(Date.parse(ostatnia) - NAKLADKA_DNI * 86400e3).toISOString().slice(0, 10);
}

async function synchronizujKonto(db: SupabaseClient, p: Poswiadczenia, uid: string): Promise<number> {
  const saldo = await pobierzSaldo(p, uid);
  if (saldo !== null) {
    await db.from('konta').update({ saldo: saldo.kwota, saldo_typ: saldo.typ, saldo_data: saldo.data, zaktualizowano: new Date().toISOString() }).eq('uid', uid);
  }
  const od = await odKiedy(db, uid);
  let dalej: string | null = null;
  const wszystkie = [];
  for (let strona = 0; strona < MAX_STRON; strona++) {
    const s = await pobierzTransakcje(p, uid, od, dalej);
    wszystkie.push(...s.transakcje);
    dalej = s.dalej;
    if (dalej === null) break;
  }
  const wiersze = (await nadajKlucze(wszystkie)).map((t) => ({ konto_uid: uid, klucz: t.klucz, data: t.data, kwota: t.kwota, waluta: t.waluta, kontrahent: t.kontrahent, opis: t.opis, status: t.status }));
  for (let i = 0; i < wiersze.length; i += 500) {
    const r = await db.from('transakcje').upsert(wiersze.slice(i, i + 500), { onConflict: 'konto_uid,klucz' });
    if (r.error !== null) throw new Error('zapis transakcji');
  }
  return wiersze.length;
}

export async function synchronizuj(db: SupabaseClient, p: Poswiadczenia): Promise<{ konta: number; transakcje: number }> {
  const { data } = await db.from('bank_sesje').select('id').eq('status', 'aktywna').gt('wazna_do', new Date().toISOString()).limit(1);
  const sesjaId = tekst(wObiekcie(lista(data)[0], 'id'));
  if (sesjaId === null) throw new Error('Brak aktywnej zgody bankowej: uruchom bank-start');
  const konta = lista((await db.from('konta').select('uid').eq('sesja_id', sesjaId)).data).map((k) => tekst(wObiekcie(k, 'uid'))).filter((u): u is string => u !== null);
  let transakcje = 0;
  for (const uid of konta) transakcje += await synchronizujKonto(db, p, uid);
  return { konta: konta.length, transakcje };
}
