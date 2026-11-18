import { jestObiekt, tekst } from '../../../../supabase/functions/_shared/guardy.ts';
import { KATEGORIE_DOMYSLNE } from './domyslne.ts';
import { ID_GRUPY_INNE, ID_INNE, MAX_ID, MAX_KATEGORII, MAX_NAZWA, MAX_SLOW, MAX_SLOWO } from './stale.ts';
import type { DefinicjaKategorii } from './typy.ts';

/** Czyta nieznane dane o kategoriach; błędne wpisy są pomijane, "Inne" jest zawsze (na końcu), a brak poprawnych daje domyślne. */
export function parsujKategorie(surowe: unknown): DefinicjaKategorii[] {
  if (!Array.isArray(surowe)) return KATEGORIE_DOMYSLNE;
  const ids = new Set<string>();
  const lista: DefinicjaKategorii[] = [];
  for (const w of surowe) {
    if (!jestObiekt(w) || lista.length >= MAX_KATEGORII) continue;
    const id = tekst(w.id);
    let nazwa = tekst(w.nazwa);
    if (!id || !nazwa || nazwa.length > MAX_NAZWA || ids.has(id)) continue;
    if (id === 'jedzenie' && nazwa === 'Jedzenie') nazwa = 'Zakupy spożywcze';
    const slowa = (Array.isArray(w.slowa) ? w.slowa : []).filter((s): s is string => typeof s === 'string' && s.trim() !== '' && s.length <= MAX_SLOWO).slice(0, MAX_SLOW);
    let grupa = tekst(w.grupa) ?? KATEGORIE_DOMYSLNE.find((k) => k.id === id)?.grupa; // stare zapisy bez grupy: domyślna grupa po id
    if (id === 'subskrypcje' && grupa === 'g-dom') grupa = 'g-subskrypcje';
    if (id === 'osoby' && (grupa === 'g-inne' || !grupa)) grupa = 'g-przelewy';
    ids.add(id);
    lista.push({ id, nazwa, slowa, ...(grupa && grupa.length <= MAX_ID ? { grupa } : {}) });
  }
  if (lista.length === 0) return KATEGORIE_DOMYSLNE;
  const inne = lista.find((k) => k.id === ID_INNE) ?? { id: ID_INNE, nazwa: 'Inne', slowa: [], grupa: ID_GRUPY_INNE };
  return [...lista.filter((k) => k.id !== ID_INNE), inne];
}
