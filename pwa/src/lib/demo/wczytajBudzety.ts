import { jestObiekt, liczba, tekst } from '../../../../supabase/functions/_shared/guardy.ts';
import type { Budzet } from '../budzety/typy.ts';
import { BUDZETY_DEMO, KLUCZ_DEMO_BUDZETY } from './stale.ts';

/** Budżety demo z localStorage; gdy nic nie zapisano, pokazuje przykładowe, żeby funkcja była widoczna. */
export function wczytajBudzety(): Budzet[] {
  try {
    const surowe = localStorage.getItem(KLUCZ_DEMO_BUDZETY);
    if (surowe === null) return BUDZETY_DEMO;
    const lista: unknown = JSON.parse(surowe);
    return (Array.isArray(lista) ? lista : []).flatMap((w): Budzet[] => {
      const limit = jestObiekt(w) ? liczba(w.limit) : null;
      const kategoria = jestObiekt(w) ? tekst(w.kategoria) : null;
      return kategoria && limit !== null && limit > 0 ? [{ kategoria, limit }] : [];
    });
  } catch {
    return BUDZETY_DEMO;
  }
}
