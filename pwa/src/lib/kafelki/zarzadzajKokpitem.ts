import { DEFINICJE_KAFELKOW, DOMYSLNA_KONFIGURACJA_KOKPITU, KLUCZ_KOKPITU } from './stale.ts';
import type { IdKafelkaSystemowego, KonfiguracjaKokpitu, WlasnyKafelek } from './typy.ts';

export function parsujKokpit(x: unknown): KonfiguracjaKokpitu {
  if (!x || typeof x !== 'object') return DOMYSLNA_KONFIGURACJA_KOKPITU;
  const obj = x as Partial<KonfiguracjaKokpitu>;

  const znane = DEFINICJE_KAFELKOW.map(([id]) => id);

  const wlasne: WlasnyKafelek[] = Array.isArray(obj.wlasne)
    ? obj.wlasne.filter(
        (w): w is WlasnyKafelek =>
          Boolean(w) &&
          typeof w.id === 'string' &&
          typeof w.tytul === 'string' &&
          ['cel', 'aktywo', 'notatka'].includes(w.rodzaj),
      )
    : DOMYSLNA_KONFIGURACJA_KOKPITU.wlasne;

  const wlasneIds = wlasne.map((w) => w.id);
  const dozwoloneWszystkie = [...znane, ...wlasneIds];

  const kolejnosc = Array.isArray(obj.kolejnosc)
    ? obj.kolejnosc.filter((id): id is string => dozwoloneWszystkie.includes(id as IdKafelkaSystemowego))
    : DOMYSLNA_KONFIGURACJA_KOKPITU.kolejnosc;

  // Uzupełnij o brakujące kafelki na końcu
  const unikalnaKolejnosc = [
    ...new Set([...kolejnosc, ...znane, ...wlasneIds]),
  ];

  const ukryte = Array.isArray(obj.ukryte)
    ? obj.ukryte.filter((id): id is string => typeof id === 'string')
    : [];

  return { kolejnosc: unikalnaKolejnosc, ukryte, wlasne };
}

export function wczytajKokpit(): KonfiguracjaKokpitu {
  try {
    const raw = localStorage.getItem(KLUCZ_KOKPITU);
    if (!raw) return DOMYSLNA_KONFIGURACJA_KOKPITU;
    return parsujKokpit(JSON.parse(raw));
  } catch {
    return DOMYSLNA_KONFIGURACJA_KOKPITU;
  }
}

export function zapiszKokpit(k: KonfiguracjaKokpitu): void {
  try {
    localStorage.setItem(KLUCZ_KOKPITU, JSON.stringify(k));
  } catch {
    // ignoruj błąd zapisu
  }
}
