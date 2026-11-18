import type { SupabaseClient } from '@supabase/supabase-js';
import { doBudzetu } from './doBudzetu.ts';
import { doKonta } from './doKonta.ts';
import { doMigawki } from './doMigawki.ts';
import { doPozycjiRecznej } from './doPozycjiRecznej.ts';
import { doStanuSynchronizacji } from './doStanuSynchronizacji.ts';
import { doTransakcji } from './doTransakcji.ts';
import type { Zrodlo } from './typy.ts';
import { zbierz } from './zbierz.ts';
import { zgrajZBanku } from './zgrajZBanku.ts';

export const zrodloSupabase = (db: SupabaseClient): Zrodlo => ({
  async konta() {
    const { data, error } = await db.from('konta').select('*').order('nazwa');
    if (error) throw new Error(error.message);
    return zbierz(data, doKonta);
  },
  async transakcje() {
    const [bank, reczne] = await Promise.all([
      db.from('transakcje').select('*').order('data', { ascending: false }).limit(500),
      db.from('pozycje_reczne').select('*').order('data', { ascending: false }).limit(500),
    ]);
    if (bank.error) throw new Error(bank.error.message);
    if (reczne.error) throw new Error(reczne.error.message);
    return [...zbierz(bank.data, doTransakcji), ...zbierz(reczne.data, doPozycjiRecznej)].sort((a, b) => b.data.localeCompare(a.data));
  },
  async dodaj(p) {
    const { data, error } = await db.from('pozycje_reczne').insert({ data: p.data, kwota: p.kwota, kontrahent: p.kontrahent || null, opis: p.opis || null }).select().single();
    if (error) throw new Error(error.message);
    const t = doPozycjiRecznej(data);
    if (!t) throw new Error('Nieoczekiwana odpowiedź bazy');
    return t;
  },
  async usun(id) {
    const { error } = await db.from('pozycje_reczne').delete().eq('id', id);
    if (error) throw new Error(error.message);
  },
  async budzety() {
    const { data, error } = await db.from('budzety_kategorii').select('*');
    if (error) throw new Error(error.message);
    return zbierz(data, doBudzetu);
  },
  async migawki() {
    const { data, error } = await db.from('migawki_sald').select('*').order('dzien').limit(5000);
    return error ? [] : zbierz(data, doMigawki);
  },
  zgraj: () => zgrajZBanku(db),
  async stanSynchronizacji() {
    const { data, error } = await db.rpc('stan_synchronizacji');
    return error || !Array.isArray(data) ? null : doStanuSynchronizacji(data[0]);
  },
  async ustawBudzet(kategoria, limit) {
    const { error } = limit === null
      ? await db.from('budzety_kategorii').delete().eq('kategoria', kategoria)
      : await db.from('budzety_kategorii').upsert({ kategoria, limit_miesieczny: limit });
    if (error) throw new Error(error.message);
  },
});
