import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { maKlucz } from './maKlucz.ts';

export const klient: SupabaseClient | null = maKlucz()
  ? createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY, { auth: { persistSession: true, autoRefreshToken: true } })
  : null;
