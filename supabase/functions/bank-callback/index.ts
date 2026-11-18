// GET /functions/v1/bank-callback?state=&code= (publiczny adres powrotu z banku).
// Przyjmuje tylko jednorazowy, niewygasły state z tabeli bank_autoryzacje, potem wymienia kod na sesję.
import { poswiadczenia, utworzSesje } from '../_shared/eb.ts';
import { klientBazy } from '../_shared/http.ts';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const strona = (status: number, tresc: string): Response =>
  new Response(`<!doctype html><html lang="pl"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>finanse</title><p>${tresc}</p></html>`, {
    status,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
  });

Deno.serve(async (req) => {
  if (req.method !== 'GET') return strona(405, 'Niedozwolona metoda.');
  const q = new URL(req.url).searchParams;
  const state = q.get('state') ?? '';
  const kod = q.get('code') ?? '';
  if (!UUID.test(state) || kod === '' || q.has('error')) return strona(400, 'Połączenie z bankiem nie powiodło się. Zacznij od nowa.');
  try {
    const db = klientBazy();
    const { data } = await db.from('bank_autoryzacje').update({ uzyte: true }).eq('state', state).eq('uzyte', false).gt('wazne_do', new Date().toISOString()).select('state');
    if (!Array.isArray(data) || data.length !== 1) return strona(400, 'Ten link wygasł albo był już użyty. Zacznij od nowa.');
    const sesja = await utworzSesje(poswiadczenia(), kod);
    if (sesja.konta.length === 0) throw new Error('sesja bez kont (zmieniony kształt odpowiedzi /sessions?)');
    // Kolejność ma znaczenie: stara sesja przestaje być aktywna dopiero, gdy nowa i jej konta są już zapisane.
    const s = await db.from('bank_sesje').insert({ id: sesja.id, bank: sesja.bank, kraj: sesja.kraj, wazna_do: sesja.wazneDo });
    if (s.error !== null) throw new Error('zapis sesji');
    const konta = sesja.konta.map((k) => ({ uid: k.uid, sesja_id: sesja.id, iban_koniec: k.ibanKoniec, nazwa: k.nazwa, waluta: k.waluta, identification_hash: k.identificationHash }));
    const k = await db.from('konta').upsert(konta, { onConflict: 'uid' });
    if (k.error !== null) throw new Error('zapis kont');
    const stare = await db.from('bank_sesje').update({ status: 'zastapiona' }).eq('status', 'aktywna').neq('id', sesja.id);
    if (stare.error !== null) throw new Error('unieważnienie starych sesji');
    return strona(200, 'Bank połączony. Możesz zamknąć tę kartę.');
  } catch (e) {
    console.error('bank-callback:', e instanceof Error ? e.message : 'nieznany błąd');
    return strona(502, 'Nie udało się dokończyć połączenia. Zacznij od nowa.');
  }
});
