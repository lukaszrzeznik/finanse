import { KLUCZ_RYTUALU } from '../alokacja/stale.ts';
import { parsujRytual } from '../alokacja/parsujRytual.ts';
import { KLUCZ_PROFILU_B2B } from '../executive/stale.ts';
import { parsujProfilB2B } from '../executive/parsujProfilB2B.ts';
import { parsujKokpit } from '../kafelki/parsujKokpit.ts';
import { KLUCZ_KOKPITU } from '../kafelki/stale.ts';
import { parsujKredyt } from '../kredyt/parsujKredyt.ts';
import { KLUCZ_KREDYTU } from '../kredyt/stale.ts';
import { jestObiekt } from '../../../../supabase/functions/_shared/guardy.ts';
import type { Ustawienia } from './typy.ts';

function stary(klucz: string): unknown {
  try {
    const raw = localStorage.getItem(klucz);
    return raw === null ? undefined : JSON.parse(raw);
  } catch {
    return undefined;
  }
}

function usun(klucze: string[]): void {
  for (const k of klucze) {
    try { localStorage.removeItem(k); } catch { /* brak removeItem albo storage: stary klucz zostaje i jest ignorowany */ }
  }
}

/** Jednorazowo wciąga dawne osobne zapisy (układ Startu, kredyt, profil B2B, rytuał) do ustawień; pole zapisane już w ustawieniach wygrywa. */
export function migrujStareKlucze(u: Ustawienia, surowe: unknown): Ustawienia {
  const jest = (pole: string) => jestObiekt(surowe) && pole in surowe;
  const wynik = { ...u };
  const zuzyte: string[] = [];
  const wciagnij = <K extends keyof Ustawienia>(pole: K, klucz: string, parsuj: (x: unknown) => Ustawienia[K]) => {
    const x = stary(klucz);
    if (x === undefined) return;
    zuzyte.push(klucz);
    if (!jest(pole)) wynik[pole] = parsuj(x);
  };
  wciagnij('kokpit', KLUCZ_KOKPITU, parsujKokpit);
  wciagnij('kredyt', KLUCZ_KREDYTU, parsujKredyt);
  wciagnij('profilB2B', KLUCZ_PROFILU_B2B, parsujProfilB2B);
  wciagnij('rytual', KLUCZ_RYTUALU, parsujRytual);
  usun(zuzyte);
  return wynik;
}
