import type { Konfiguracja } from './typy.ts';

function godzina(tekst: string | undefined, domyslna: string): { godzina: number; minuta: number } {
  const m = /^(\d{1,2}):(\d{2})$/.exec(tekst ?? domyslna);
  const g = Number(m?.[1]), min = Number(m?.[2]);
  if (!m || g > 23 || min > 59) throw new Error(`Niepoprawna godzina "${tekst}" (oczekiwano GG:MM)`);
  return { godzina: g, minuta: min };
}

/** Czyta i waliduje konfigurację z zmiennych środowiskowych; błąd mówi, której zmiennej brakuje (bez wypisywania wartości sekretów). */
export function wczytajKonfiguracje(env: Record<string, string | undefined>): Konfiguracja {
  const adresBazy = env.DATABASE_URL;
  if (!adresBazy) throw new Error('Brak zmiennej DATABASE_URL');
  const klucz = Buffer.from(env.KLUCZ_KOPII ?? '', 'base64');
  if (klucz.length !== 32) throw new Error('KLUCZ_KOPII musi być 32 bajtami w base64 (openssl rand -base64 32)');
  const ile = Number(env.ILE_KOPII ?? '30');
  if (!Number.isInteger(ile) || ile < 1 || ile > 365) throw new Error('ILE_KOPII musi być liczbą całkowitą 1-365');
  return {
    adresBazy, plikCa: env.BAZA_CA || null, klucz, katalogKopii: env.KATALOG_KOPII || '/kopie', ileKopii: ile,
    godzinaMigawki: godzina(env.GODZINA_MIGAWKI, '03:05'), godzinaKopii: godzina(env.GODZINA_KOPII, '03:20'),
  };
}
