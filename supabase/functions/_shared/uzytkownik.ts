// Funkcje wywoływane z aplikacji przez zalogowanego użytkownika: CORS dla dozwolonych adresów, sprawdzenie tokenu Auth i listy `dostep`, nagłówki PSU.
import type { NaglowkiPsu } from './eb-typy.ts';

const WZORZEC_IP = /^[0-9a-fA-F:.]{3,45}$/;

/** Nagłówki CORS dla adresu aplikacji z APP_ORIGINS (po przecinku). Brak Origin (żądanie serwerowe) = nagłówki bazowe; nieznany adres = null. */
export function naglowkiOdpowiedzi(req: Request): Record<string, string> | null {
  const dozwolone = (Deno.env.get('APP_ORIGINS') ?? '').split(',').map((s) => s.trim()).filter((s) => s !== '');
  const origin = req.headers.get('origin');
  const baza: Record<string, string> = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', Vary: 'Origin' };
  if (origin === null) return baza;
  if (!dozwolone.includes(origin)) return null;
  return { ...baza, 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
}

export const odpowiedz = (status: number, cialo: object, naglowki: Record<string, string>): Response => new Response(JSON.stringify(cialo), { status, headers: naglowki });

/** Użytkownik z ważnym tokenem Auth i wpisem w `dostep` (RLS zwraca tylko jego wiersz). */
export async function maDostep(req: Request): Promise<boolean> {
  const url = Deno.env.get('SUPABASE_URL'), anon = Deno.env.get('SUPABASE_ANON_KEY'), jwt = req.headers.get('authorization') ?? '';
  if (!url || !anon || !jwt.startsWith('Bearer ')) return false;
  const naglowki = { apikey: anon, Authorization: jwt };
  const uzytkownik = await fetch(`${url}/auth/v1/user`, { headers: naglowki, signal: AbortSignal.timeout(10000) });
  if (!uzytkownik.ok) return false;
  const dostep = await fetch(`${url}/rest/v1/dostep?select=user_id&limit=1`, { headers: naglowki, signal: AbortSignal.timeout(10000) });
  const osoby: unknown = await dostep.json().catch(() => null);
  return dostep.ok && Array.isArray(osoby) && osoby.length === 1;
}

/** IP i przeglądarka człowieka, który kliknął przycisk (do nagłówków PSU w Enable Banking); brak lub niepoprawna wartość = null. */
export function naglowkiPsu(req: Request): NaglowkiPsu {
  const ip = (req.headers.get('cf-connecting-ip') ?? req.headers.get('x-forwarded-for')?.split(',')[0] ?? req.headers.get('x-real-ip') ?? '').trim();
  const ua = (req.headers.get('user-agent') ?? '').trim().slice(0, 300);
  return { ip: WZORZEC_IP.test(ip) ? ip : null, userAgent: ua === '' ? null : ua };
}
