// Logika synchronizacji: salda i transakcje dla kont z aktywnej sesji.
// Dwa źródła odczytu: "cron" (w tle, limit PSD2 4 odczyty na dobę) i "reczny" (przycisk Zgraj, użytkownik obecny: nagłówki PSU, bank nie stosuje limitu odczytów w tle).
import type { SupabaseClient } from 'npm:@supabase/supabase-js@2.118.0';
import { pobierzSaldo, pobierzTransakcje, type Poswiadczenia } from './eb.ts';
import { lista, liczba, tekst, wObiekcie } from './guardy.ts';
import type { NaglowkiPsu, Transakcja } from './eb-typy.ts';
import { nadajKlucze } from './klucz.ts';

export type ZrodloOdczytu = 'cron' | 'reczny';

const LIMIT_CRON_DOBA = 4;
const MIN_ODSTEP_CRON_GODZIN = 6;
const LIMIT_RECZNY_DOBA = 30;
const MIN_ODSTEP_RECZNY_SEKUND = 20;
const HISTORIA_DNI = 90;
const NAKLADKA_DNI = 7;
const MAX_STRON = 20;

const dniWstecz = (dni: number): string => new Date(Date.now() - dni * 86400e3).toISOString().slice(0, 10);

/** Czy `od` to poprawna data RRRR-MM-DD z ostatnich HISTORIA_DNI dni (ręczne dociągnięcie starszych dni). */
export const czyOdPoprawne = (od: unknown): od is string => typeof od === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(od) && od >= dniWstecz(HISTORIA_DNI) && od <= dniWstecz(0);

/** Rezerwuje odczyt w dzienniku PRZED wywołaniem banku (liczą się też nieudane i przerwane próby, bo bank je widzi). Limity liczone osobno dla cron i ręcznych. */
export async function zarezerwuj(db: SupabaseClient, zrodlo: ZrodloOdczytu): Promise<{ blad: string } | { id: number }> {
  const odczyt = await db.from('bank_sync_log').select('czas').eq('zrodlo', zrodlo).gt('czas', new Date(Date.now() - 86400e3).toISOString()).order('czas', { ascending: false });
  if (odczyt.error !== null) return { blad: 'Nie można sprawdzić limitu odczytów' };
  const czasy = lista(odczyt.data).map((w) => tekst(wObiekcie(w, 'czas'))).filter((c): c is string => c !== null);
  const limit = zrodlo === 'cron' ? LIMIT_CRON_DOBA : LIMIT_RECZNY_DOBA;
  if (czasy.length >= limit) return { blad: zrodlo === 'cron' ? 'Limit 4 odczytów na dobę' : 'Za dużo ręcznych odczytów dzisiaj' };
  const minOdstepMs = zrodlo === 'cron' ? MIN_ODSTEP_CRON_GODZIN * 3600e3 : MIN_ODSTEP_RECZNY_SEKUND * 1000;
  const ostatni = czasy[0];
  if (ostatni !== undefined && Date.now() - Date.parse(ostatni) < minOdstepMs) {
    return { blad: zrodlo === 'cron' ? 'Za wcześnie: odczyt najwyżej co 6 godzin' : 'Za wcześnie: poczekaj chwilę przed kolejnym zgraniem' };
  }
  const wpis = await db.from('bank_sync_log').insert({ wynik: 'start', zrodlo }).select('id').single();
  const id = wObiekcie(wpis.data, 'id');
  return wpis.error === null && typeof id === 'number' ? { id } : { blad: 'Nie można zapisać odczytu w dzienniku' };
}

async function odKiedy(db: SupabaseClient, uid: string): Promise<string> {
  const { data } = await db.from('transakcje').select('data').eq('konto_uid', uid).order('data', { ascending: false }).limit(1);
  const ostatnia = tekst(wObiekcie(lista(data)[0], 'data'));
  return ostatnia === null ? dniWstecz(HISTORIA_DNI) : new Date(Date.parse(ostatnia) - NAKLADKA_DNI * 86400e3).toISOString().slice(0, 10);
}

async function synchronizujKonto(db: SupabaseClient, p: Poswiadczenia, uid: string, psu: NaglowkiPsu | undefined, odDnia: string | undefined): Promise<number> {
  const saldo = await pobierzSaldo(p, uid, psu);
  if (saldo !== null) {
    await db.from('konta').update({ saldo: saldo.kwota, saldo_typ: saldo.typ, saldo_data: saldo.data, zaktualizowano: new Date().toISOString() }).eq('uid', uid);
  }
  const od = odDnia ?? await odKiedy(db, uid);
  let dalej: string | null = null;
  const wszystkie: Transakcja[] = [];
  for (let strona = 0; strona < MAX_STRON; strona++) {
    const s = await pobierzTransakcje(p, uid, od, dalej, psu);
    wszystkie.push(...s.transakcje);
    dalej = s.dalej;
    if (dalej === null) break;
  }
  if (dalej !== null) throw new Error('Za dużo stron transakcji: przerwano, żeby nie zgubić starszych');
  const wiersze = (await nadajKlucze(wszystkie)).map((t) => ({
    konto_uid: uid, klucz: t.klucz, data: t.data, data_transakcji: t.dataTransakcji, data_waluty: t.dataWaluty, mcc: t.mcc,
    kwota: t.kwota, waluta: t.waluta, kontrahent: t.kontrahent, opis: t.opis, status: t.status,
  }));
  for (let i = 0; i < wiersze.length; i += 500) {
    const r = await db.from('transakcje').upsert(wiersze.slice(i, i + 500), { onConflict: 'konto_uid,klucz' });
    if (r.error !== null) throw new Error('zapis transakcji');
  }
  return wiersze.length;
}

async function liczbaTransakcji(db: SupabaseClient): Promise<number> {
  const { count } = await db.from('transakcje').select('id', { count: 'exact', head: true });
  return liczba(count) ?? 0;
}

export type WynikSynchronizacji = { konta: number; transakcje: number; nowe: number };

export async function synchronizuj(db: SupabaseClient, p: Poswiadczenia, psu?: NaglowkiPsu, odDnia?: string): Promise<WynikSynchronizacji> {
  const { data } = await db.from('bank_sesje').select('id').eq('status', 'aktywna').gt('wazna_do', new Date().toISOString()).limit(1);
  const sesjaId = tekst(wObiekcie(lista(data)[0], 'id'));
  if (sesjaId === null) throw new Error('Brak aktywnej zgody bankowej: uruchom bank-start');
  const konta = lista((await db.from('konta').select('uid').eq('sesja_id', sesjaId)).data).map((k) => tekst(wObiekcie(k, 'uid'))).filter((u): u is string => u !== null);
  const przed = await liczbaTransakcji(db);
  let transakcje = 0;
  for (const uid of konta) transakcje += await synchronizujKonto(db, p, uid, psu, odDnia);
  return { konta: konta.length, transakcje, nowe: Math.max(0, (await liczbaTransakcji(db)) - przed) };
}
