import type { Page, Route } from '@playwright/test';
import { konto, zestawStandardowy, type Rekord } from './dane.ts';
import { DZIS } from './stale.ts';
import { budujSesje, wstawSesje } from './sesja.ts';

export type Tabela = 'konta' | 'transakcje' | 'pozycje_reczne' | 'budzety_kategorii' | 'ustawienia_aplikacji' | 'migawki_sald';

export type Scenariusz = {
  konta: Rekord[];
  transakcje: Rekord[];
  reczne: Rekord[];
  budzety: Rekord[];
  migawki: Rekord[];
  /** Zapisane ustawienia konta (payload + rewizja) albo null = konto bez ustawień. */
  ustawienia: { payload: unknown; revision: number } | null;
  zalogowany: boolean;
  /** Kod HTTP, którym odpowie wskazana tabela (np. 500), zamiast danych. */
  bladTabeli: Partial<Record<Tabela, number>>;
  /** Opóźnienie każdej odpowiedzi REST w ms (do testów szkieletu ładowania). */
  opoznienieMs: number;
  /** Co zwraca zapis ustawień (RPC zapisz_ustawienia): kolejna rewizja, konflikt (null) albo błąd serwera. */
  zapisUstawien: 'ok' | 'konflikt' | 'blad';
  /** Wynik logowania hasłem (auth/v1/token): poprawne, złe dane, limit prób, niepotwierdzony e-mail, błąd serwera albo brak sieci. */
  logowanie: 'ok' | 'bledne' | 'limit' | 'niepotwierdzony' | 'serwer' | 'siec';
  /** Błąd zapisu (POST/DELETE/PATCH) w pozycje_reczne i budzety_kategorii: kod HTTP albo null = zapis działa. */
  bladZapisu: number | null;
  /** Opóźnienie odpowiedzi logowania w ms. */
  opoznienieLogowaniaMs: number;
  /** Odpowiedź funkcji `zgraj` (przycisk Zgraj); null = funkcje niedostępne (503). */
  zgraj: { status: number; cialo: unknown; opoznienieMs?: number } | null;
  /** Odpowiedź funkcji bazy `stan_synchronizacji`: wiersze (pusta lista = brak dostępu) albo kod błędu HTTP (np. 404, gdy migracji nie wgrano). */
  synchronizacja: Rekord[] | number;
};

export type Przechwycone = {
  zapytania: { metoda: string; sciezka: string; body: unknown }[];
  zapisyUstawien: unknown[];
  poza: string[];
};

export const scenariuszDomyslny = (): Scenariusz => ({
  konta: [konto()], transakcje: zestawStandardowy(), reczne: [], budzety: [], migawki: [], ustawienia: null, zalogowany: true,
  bladTabeli: {}, opoznienieMs: 0, zapisUstawien: 'ok', logowanie: 'bledne', opoznienieLogowaniaMs: 0, bladZapisu: null, zgraj: null,
  synchronizacja: [{ ostatni_odczyt: '2026-11-17T06:05:00Z', ostatni_wynik: 'ok', zgoda_do: '2027-02-01T00:00:00Z' }],
});

const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*', 'access-control-expose-headers': '*' };
const json = (route: Route, status: number, body: unknown) => route.fulfill({ status, headers: { ...CORS, 'content-type': 'application/json' }, body: JSON.stringify(body) });

function odpowiedzReczne(route: Route, metoda: string, body: unknown, scenariusz: Scenariusz) {
  if (metoda === 'GET') return json(route, 200, scenariusz.reczne);
  if (metoda === 'DELETE') return route.fulfill({ status: 204, headers: CORS });
  const nowa = { id: `r-nowa-${scenariusz.reczne.length + 1}`, ...(typeof body === 'object' && body !== null ? body : {}) };
  scenariusz.reczne = [nowa, ...scenariusz.reczne];
  return route.fulfill({ status: 201, headers: { ...CORS, 'content-type': 'application/json' }, body: JSON.stringify(nowa) });
}

const BLEDY_AUTH = {
  bledne: [400, 'invalid_credentials', 'Invalid login credentials'],
  limit: [429, 'over_request_rate_limit', 'Too many requests'],
  niepotwierdzony: [400, 'email_not_confirmed', 'Email not confirmed'],
  serwer: [500, 'unexpected_failure', 'Internal error'],
} as const;

function odpowiedzLogowania(route: Route, wynik: Scenariusz['logowanie']) {
  if (wynik === 'siec') return route.abort('connectionrefused');
  if (wynik === 'ok') return json(route, 200, budujSesje());
  const [status, kod, msg] = BLEDY_AUTH[wynik];
  return json(route, status, { error: kod, error_code: kod, msg });
}

/** Przechwytuje cały ruch do fałszywego Supabase; wszystko inne spoza aplikacji jest blokowane (test nie może wyjść w sieć). */
export async function zamockuj(page: Page, nad: Partial<Scenariusz> = {}): Promise<{ scenariusz: Scenariusz; przechwycone: Przechwycone }> {
  const scenariusz = { ...scenariuszDomyslny(), ...nad };
  const przechwycone: Przechwycone = { zapytania: [], zapisyUstawien: [], poza: [] };
  let rewizja = scenariusz.ustawienia?.revision ?? 0;
  await page.clock.setFixedTime(DZIS);
  if (scenariusz.zalogowany) await wstawSesje(page);

  await page.route('**/*', async (route) => {
    const url = new URL(route.request().url());
    if (url.hostname === '127.0.0.1' || url.hostname === 'localhost') return route.continue();
    if (url.hostname !== 'e2e.supabase.test') { przechwycone.poza.push(url.href); return route.abort(); }
    const metoda = route.request().method();
    if (metoda === 'OPTIONS') return route.fulfill({ status: 204, headers: CORS });
    const sciezka = url.pathname;
    const body: unknown = route.request().postDataJSON?.() ?? null;
    przechwycone.zapytania.push({ metoda, sciezka, body });
    if (scenariusz.opoznienieMs > 0) await new Promise((r) => setTimeout(r, scenariusz.opoznienieMs));
    const tabela = sciezka.replace('/rest/v1/', '') as Tabela;
    const kod = scenariusz.bladTabeli[tabela];
    if (sciezka.startsWith('/rest/v1/') && kod) return json(route, kod, { message: 'Błąd serwera (mock)', code: 'XX000' });
    if (sciezka === '/rest/v1/konta') return json(route, 200, scenariusz.konta);
    if (sciezka === '/rest/v1/transakcje') return json(route, 200, scenariusz.transakcje);
    if (metoda !== 'GET' && sciezka.startsWith('/rest/v1/') && scenariusz.bladZapisu) return json(route, scenariusz.bladZapisu, { message: 'Błąd zapisu (mock)', code: 'XX000' });
    if (sciezka === '/rest/v1/pozycje_reczne') return odpowiedzReczne(route, metoda, body, scenariusz);
    if (sciezka === '/rest/v1/budzety_kategorii') return json(route, 200, scenariusz.budzety);
    if (sciezka === '/rest/v1/migawki_sald') return json(route, 200, scenariusz.migawki);
    if (sciezka === '/rest/v1/ustawienia_aplikacji') return json(route, 200, scenariusz.ustawienia ? [scenariusz.ustawienia] : []);
    if (sciezka === '/rest/v1/rpc/zapisz_ustawienia') {
      przechwycone.zapisyUstawien.push(body);
      if (scenariusz.zapisUstawien === 'blad') return json(route, 500, { message: 'Błąd zapisu (mock)' });
      if (scenariusz.zapisUstawien === 'konflikt') return json(route, 200, null);
      return json(route, 200, ++rewizja);
    }
    if (sciezka.startsWith('/auth/v1/token')) {
      if (scenariusz.opoznienieLogowaniaMs > 0) await new Promise((r) => setTimeout(r, scenariusz.opoznienieLogowaniaMs));
      return odpowiedzLogowania(route, scenariusz.logowanie);
    }
    if (sciezka.startsWith('/auth/v1/logout')) return route.fulfill({ status: 204, headers: CORS });
    if (sciezka === '/rest/v1/rpc/stan_synchronizacji') return typeof scenariusz.synchronizacja === 'number' ? json(route, scenariusz.synchronizacja, { message: 'Błąd (mock)' }) : json(route, 200, scenariusz.synchronizacja);
    if (sciezka === '/functions/v1/zgraj' && scenariusz.zgraj) {
      if (scenariusz.zgraj.opoznienieMs) await new Promise((r) => setTimeout(r, scenariusz.zgraj?.opoznienieMs));
      return json(route, scenariusz.zgraj.status, scenariusz.zgraj.cialo);
    }
    if (sciezka.startsWith('/functions/v1/')) return json(route, 503, { error: 'AI niedostępne (mock)' });
    return json(route, 404, { message: `Brak mocka: ${sciezka}` });
  });
  return { scenariusz, przechwycone };
}
