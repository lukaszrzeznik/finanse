import { jestObiekt } from '../../../../supabase/functions/_shared/guardy.ts';
import { czyRodzajKafelka } from './czyRodzajKafelka.ts';
import { DEFINICJE_KAFELKOW, DOMYSLNA_KONFIGURACJA_KOKPITU } from './stale.ts';
import type { KonfiguracjaKokpitu, WlasnyKafelek } from './typy.ts';

function parsujWlasny(x: unknown): WlasnyKafelek[] {
  if (!jestObiekt(x) || typeof x.id !== 'string' || typeof x.tytul !== 'string' || !czyRodzajKafelka(x.rodzaj)) return [];
  const kafelek: WlasnyKafelek = { id: x.id, tytul: x.tytul, rodzaj: x.rodzaj };
  if (typeof x.wartoscAktualna === 'number') kafelek.wartoscAktualna = x.wartoscAktualna;
  if (typeof x.wartoscDocelowa === 'number') kafelek.wartoscDocelowa = x.wartoscDocelowa;
  if (typeof x.tekst === 'string') kafelek.tekst = x.tekst;
  if (typeof x.podtytul === 'string') kafelek.podtytul = x.podtytul;
  return [kafelek];
}

export function parsujKokpit(x: unknown): KonfiguracjaKokpitu {
  if (!jestObiekt(x)) return DOMYSLNA_KONFIGURACJA_KOKPITU;
  const znane: string[] = DEFINICJE_KAFELKOW.map(([id]) => id);

  const wlasne = Array.isArray(x.wlasne) ? x.wlasne.flatMap(parsujWlasny) : DOMYSLNA_KONFIGURACJA_KOKPITU.wlasne;
  const wlasneIds = wlasne.map((w) => w.id);
  const dozwolone = [...znane, ...wlasneIds];

  const kolejnosc = Array.isArray(x.kolejnosc)
    ? x.kolejnosc.filter((id): id is string => typeof id === 'string' && dozwolone.includes(id))
    : DOMYSLNA_KONFIGURACJA_KOKPITU.kolejnosc;
  const unikalnaKolejnosc = [...new Set([...kolejnosc, ...znane, ...wlasneIds])];

  const zapisaneUkryte = Array.isArray(x.ukryte) ? x.ukryte.filter((id): id is string => typeof id === 'string') : [];
  // Kafelek nieznany w zapisie (np. dodany w nowej wersji) startuje tak, jak w układzie domyślnym: ukryty, jeśli domyślnie jest ukryty.
  const nowe = znane.filter((id) => !kolejnosc.includes(id) && DOMYSLNA_KONFIGURACJA_KOKPITU.ukryte.includes(id));
  const ukryte = [...new Set([...zapisaneUkryte, ...nowe])];

  return { kolejnosc: unikalnaKolejnosc, ukryte, wlasne };
}
