import type { Page } from '@playwright/test';
import { KLUCZ_SESJI, UID } from './stale.ts';

const b64 = (o: unknown): string => Buffer.from(JSON.stringify(o)).toString('base64url');

/** Sesja Supabase Auth wygląda jak prawdziwa (JWT z odległym exp), ale podpis jest fałszywy: nic poza mockami jej nie przyjmie. */
export function budujSesje(email = 'test@e2e.pl'): Record<string, unknown> {
  const exp = 4_102_444_800; // rok 2100
  const token = `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ sub: UID, role: 'authenticated', exp, email })}.podpis`;
  return {
    access_token: token, refresh_token: 'e2e-refresh', token_type: 'bearer', expires_in: 3600, expires_at: exp,
    user: { id: UID, aud: 'authenticated', role: 'authenticated', email, app_metadata: {}, user_metadata: {}, created_at: '2026-01-01T00:00:00Z' },
  };
}

/** Wstawia sesję do localStorage przed startem aplikacji (jak po prawdziwym logowaniu). */
export async function wstawSesje(page: Page, sesja: Record<string, unknown> = budujSesje()): Promise<void> {
  await page.addInitScript(([klucz, wartosc]) => localStorage.setItem(klucz, wartosc), [KLUCZ_SESJI, JSON.stringify(sesja)] as const);
}
