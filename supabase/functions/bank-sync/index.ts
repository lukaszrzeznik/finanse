// POST /functions/v1/bank-sync (nagłówek x-admin-token): pobiera salda i transakcje do bazy.
import { poswiadczenia } from '../_shared/eb.ts';
import { json, klientBazy, wymagajAdmina } from '../_shared/http.ts';
import { ograniczenie, synchronizuj } from './sync.ts';

Deno.serve(async (req) => {
  if (req.method !== 'POST') return json(405, { blad: 'Użyj POST' });
  const brak = await wymagajAdmina(req);
  if (brak !== null) return brak;
  const db = klientBazy();
  try {
    const limit = await ograniczenie(db);
    if (limit !== null) return json(429, { blad: limit });
    const wynik = await synchronizuj(db, poswiadczenia());
    await db.from('bank_sync_log').insert({ wynik: 'ok' });
    return json(200, wynik);
  } catch (e) {
    console.error('bank-sync:', e instanceof Error ? e.message : 'nieznany błąd');
    await db.from('bank_sync_log').insert({ wynik: 'blad' });
    return json(502, { blad: 'Synchronizacja nie powiodła się' });
  }
});
