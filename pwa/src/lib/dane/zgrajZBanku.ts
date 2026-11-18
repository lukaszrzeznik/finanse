import { FunctionsHttpError, type SupabaseClient } from '@supabase/supabase-js';
import { jestObiekt, liczba, tekst } from '../../../../supabase/functions/_shared/guardy.ts';
import type { WynikZgrania } from './typy.ts';

const BLAD_POLACZENIA = 'Nie udało się połączyć z bankiem. Spróbuj za chwilę.';

/** Wywołuje funkcję Edge `zgraj` jako zalogowany użytkownik; odpowiedź i błąd przechodzą przez strażniki, komunikat jest po polsku. */
export async function zgrajZBanku(db: SupabaseClient): Promise<WynikZgrania> {
  const { data, error } = await db.functions.invoke('zgraj', { body: {} });
  if (error) {
    const tresc: unknown = error instanceof FunctionsHttpError ? await error.context.json().catch(() => null) : null;
    return { ok: false, blad: (jestObiekt(tresc) ? tekst(tresc.blad) : null) ?? BLAD_POLACZENIA };
  }
  return { ok: true, nowe: jestObiekt(data) ? (liczba(data.nowe) ?? 0) : 0 };
}
