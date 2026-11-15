// Wspólne: odpowiedzi JSON, klient bazy (service_role), strażnik tokenu administratora.
import { createClient, type SupabaseClient } from 'npm:@supabase/supabase-js@2.118.0';

export const json = (status: number, cialo: object): Response =>
  new Response(JSON.stringify(cialo), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });

export function klientBazy(): SupabaseClient {
  const url = Deno.env.get('SUPABASE_URL');
  const klucz = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !klucz) throw new Error('Brak SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY');
  return createClient(url, klucz, { auth: { persistSession: false } });
}

async function skrot(s: string): Promise<Uint8Array> {
  return new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
}

/** Zwraca Response z błędem, gdy token się nie zgadza (porównanie stałoczasowe na skrótach), albo null gdy OK. */
export async function wymagajAdmina(req: Request): Promise<Response | null> {
  const oczekiwany = Deno.env.get('ADMIN_TOKEN');
  if (!oczekiwany || oczekiwany.length < 32) return json(500, { blad: 'Funkcja nieskonfigurowana' });
  const [a, b] = await Promise.all([skrot(req.headers.get('x-admin-token') ?? ''), skrot(oczekiwany)]);
  let roznica = 0;
  for (let i = 0; i < a.length; i++) roznica |= (a[i] ?? 0) ^ (b[i] ?? 0);
  return roznica === 0 ? null : json(401, { blad: 'Brak dostępu' });
}
