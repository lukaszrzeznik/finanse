import { parsujKokpit } from './parsujKokpit.ts';
import { DOMYSLNA_KONFIGURACJA_KOKPITU, KLUCZ_KOKPITU } from './stale.ts';
import type { KonfiguracjaKokpitu } from './typy.ts';

export function wczytajKokpit(): KonfiguracjaKokpitu {
  try {
    const raw = localStorage.getItem(KLUCZ_KOKPITU);
    if (!raw) return DOMYSLNA_KONFIGURACJA_KOKPITU;
    return parsujKokpit(JSON.parse(raw));
  } catch {
    return DOMYSLNA_KONFIGURACJA_KOKPITU;
  }
}
