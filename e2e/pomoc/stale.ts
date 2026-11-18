/** Fałszywy backend: ten sam adres, który dostaje aplikacja w webServer (playwright.config.ts). */
export const SUPABASE_URL = 'https://e2e.supabase.test';
/** supabase-js trzyma sesję pod kluczem sb-<pierwszy człon hosta>-auth-token. */
export const KLUCZ_SESJI = 'sb-e2e-auth-token';
export const UID = '11111111-1111-4111-8111-111111111111';
/** Ustalony "dziś": wtorek 17.11.2026, południe w Warszawie. Testy nie zależą od prawdziwej daty. */
export const DZIS = new Date('2026-11-17T12:00:00+01:00');
export const DZIS_ISO = '2026-11-17';
export const KONTO_UID = 'konto-1';
