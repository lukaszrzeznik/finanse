// POST /functions/v1/bank-start (nagłówek x-admin-token) -> { url }: adres logowania do banku. Otwiera go właściciel.
import { poswiadczenia, zacznijAutoryzacje } from '../_shared/eb.ts';
import { tekst, wObiekcie } from '../_shared/guardy.ts';
import { json, klientBazy, wymagajAdmina } from '../_shared/http.ts';

const DNI_ZGODY = 179; // maksimum banku to 180 dni

Deno.serve(async (req) => {
  if (req.method !== 'POST') return json(405, { blad: 'Użyj POST' });
  const brak = await wymagajAdmina(req);
  if (brak !== null) return brak;
  try {
    const { data, error } = await klientBazy().from('bank_autoryzacje').insert({}).select('state').single();
    const state = tekst(wObiekcie(data, 'state'));
    if (error !== null || state === null) return json(500, { blad: 'Nie udało się zapisać autoryzacji' });
    const redirect = `${Deno.env.get('SUPABASE_URL') ?? ''}/functions/v1/bank-callback`;
    return json(200, { url: await zacznijAutoryzacje(poswiadczenia(), state, redirect, DNI_ZGODY) });
  } catch (e) {
    console.error('bank-start:', e instanceof Error ? e.message : 'nieznany błąd');
    return json(502, { blad: 'Błąd połączenia z Enable Banking' });
  }
});
