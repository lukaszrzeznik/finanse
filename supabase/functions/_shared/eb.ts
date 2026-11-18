// Klient API Enable Banking (tylko odczyt kont). Klucz prywatny nigdy nie opuszcza funkcji Edge.
import { podpiszJwt } from './jwt.ts';
import { tekst, wObiekcie } from './guardy.ts';
import { parsujSaldo, parsujSesje, parsujStroneTransakcji } from './eb-parse.ts';
import type { NaglowkiPsu, Saldo, Sesja, StronaTransakcji } from './eb-typy.ts';

const API = 'https://api.enablebanking.com';

export type Poswiadczenia = { appId: string; pem: string };

export function poswiadczenia(): Poswiadczenia {
  const appId = Deno.env.get('EB_APP_ID');
  const pem = Deno.env.get('EB_PRIVATE_KEY');
  if (!appId || !pem) throw new Error('Brak sekretów EB_APP_ID / EB_PRIVATE_KEY');
  return { appId, pem };
}

async function zapytaj(p: Poswiadczenia, metoda: 'GET' | 'POST', sciezka: string, cialo?: object, psu?: NaglowkiPsu): Promise<unknown> {
  const naglowki: Record<string, string> = { Authorization: `Bearer ${await podpiszJwt(p.appId, p.pem)}`, 'Content-Type': 'application/json' };
  if (psu?.ip) naglowki['Psu-Ip-Address'] = psu.ip;
  if (psu?.userAgent) naglowki['Psu-User-Agent'] = psu.userAgent;
  const odp = await fetch(`${API}${sciezka}`, {
    method: metoda,
    headers: naglowki,
    signal: AbortSignal.timeout(30000),
    body: cialo === undefined ? undefined : JSON.stringify(cialo),
  });
  const json: unknown = await odp.json().catch(() => null);
  if (!odp.ok) throw new Error(`Enable Banking ${String(odp.status)}: ${tekst(wObiekcie(json, 'message')) ?? 'bez opisu'}`);
  return json;
}

export async function zacznijAutoryzacje(p: Poswiadczenia, state: string, redirectUrl: string, dniZgody: number): Promise<string> {
  const json = await zapytaj(p, 'POST', '/auth', {
    access: { valid_until: new Date(Date.now() + dniZgody * 86400e3).toISOString() },
    aspsp: { name: 'Bank Millennium', country: 'PL' },
    state,
    redirect_url: redirectUrl,
    psu_type: 'personal',
  });
  const url = tekst(wObiekcie(json, 'url'));
  if (url === null) throw new Error('Enable Banking nie zwróciło adresu autoryzacji');
  return url;
}

export async function utworzSesje(p: Poswiadczenia, kod: string): Promise<Sesja> {
  const sesja = parsujSesje(await zapytaj(p, 'POST', '/sessions', { code: kod }));
  if (sesja === null) throw new Error('Nieoczekiwana odpowiedź /sessions');
  return sesja;
}

export async function pobierzSaldo(p: Poswiadczenia, uid: string, psu?: NaglowkiPsu): Promise<Saldo | null> {
  return parsujSaldo(await zapytaj(p, 'GET', `/accounts/${encodeURIComponent(uid)}/balances`, undefined, psu));
}

export async function pobierzTransakcje(p: Poswiadczenia, uid: string, od: string, dalej: string | null, psu?: NaglowkiPsu): Promise<StronaTransakcji> {
  const q = new URLSearchParams({ date_from: od, transaction_status: 'BOOK' });
  if (dalej !== null) q.set('continuation_key', dalej);
  return parsujStroneTransakcji(await zapytaj(p, 'GET', `/accounts/${encodeURIComponent(uid)}/transactions?${q.toString()}`, undefined, psu));
}
