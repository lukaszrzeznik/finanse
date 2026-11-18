// POST /functions/v1/zgraj (token zalogowanego użytkownika z listy `dostep`): ręczne zgranie sald i transakcji z banku.
// Użytkownik jest obecny, więc przekazujemy jego nagłówki PSU i bank nie stosuje limitu odczytów w tle. Osobne, łagodniejsze limity niż cron.
import { poswiadczenia } from '../_shared/eb.ts';
import { klientBazy } from '../_shared/http.ts';
import { czyOdPoprawne, synchronizuj, zarezerwuj } from '../_shared/sync.ts';
import { maDostep, naglowkiOdpowiedzi, naglowkiPsu, odpowiedz } from '../_shared/uzytkownik.ts';

const opisBledu = (e: unknown): string => {
  const m = e instanceof Error ? e.message : '';
  if (m.includes('Brak aktywnej zgody')) return 'Zgoda bankowa wygasła: zaloguj się w banku ponownie.';
  if (m.includes('429')) return 'Bank chwilowo nie pozwala na kolejny odczyt. Spróbuj za kilka minut.';
  return 'Nie udało się pobrać danych z banku.';
};

Deno.serve(async (req) => {
  const naglowki = naglowkiOdpowiedzi(req);
  if (naglowki === null) return new Response(JSON.stringify({ blad: 'Brak dostępu' }), { status: 403 });
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: naglowki });
  if (req.method !== 'POST') return odpowiedz(405, { blad: 'Użyj POST' }, naglowki);
  if (!(await maDostep(req))) return odpowiedz(401, { blad: 'Zaloguj się' }, naglowki);
  const cialo: unknown = await req.json().catch(() => null);
  const od: unknown = typeof cialo === 'object' && cialo !== null && 'od' in cialo ? cialo.od : undefined;
  if (od !== undefined && !czyOdPoprawne(od)) return odpowiedz(400, { blad: 'Niepoprawna data początkowa' }, naglowki);
  // Bez nagłówków użytkownika bank uznałby odczyt za zwykły, w tle (limit 4/dobę): ręczne zgrywanie wymaga danych przeglądarki.
  const psu = naglowkiPsu(req);
  if (psu.ip === null && psu.userAgent === null) return odpowiedz(400, { blad: 'Zgrywanie działa tylko z przycisku w aplikacji' }, naglowki);
  const db = klientBazy();
  const rezerwacja = await zarezerwuj(db, 'reczny');
  if ('blad' in rezerwacja) return odpowiedz(429, { blad: rezerwacja.blad }, naglowki);
  try {
    const wynik = await synchronizuj(db, poswiadczenia(), psu, od);
    await db.from('bank_sync_log').update({ wynik: 'ok' }).eq('id', rezerwacja.id);
    return odpowiedz(200, wynik, naglowki);
  } catch (e) {
    console.error('zgraj:', e instanceof Error ? e.message : 'nieznany błąd');
    await db.from('bank_sync_log').update({ wynik: 'blad' }).eq('id', rezerwacja.id);
    return odpowiedz(502, { blad: opisBledu(e) }, naglowki);
  }
});
