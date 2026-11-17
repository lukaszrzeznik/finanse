import { jestObiekt, tekst } from '../../../../supabase/functions/_shared/guardy.ts';
import { GRUPY_DOMYSLNE } from './grupyDomyslne.ts';
import { ID_GRUPY_INNE, MAX_GRUP, MAX_NAZWA, NAZWA_GRUPY_INNE } from './stale.ts';
import type { DefinicjaGrupy } from './typy.ts';

/** Czyta nieznane dane o grupach; błędne wpisy są pomijane, "Inne" jest zawsze (na końcu), a brak poprawnych daje domyślne. */
export function parsujGrupy(surowe: unknown): DefinicjaGrupy[] {
  if (!Array.isArray(surowe)) return GRUPY_DOMYSLNE;
  const ids = new Set<string>();
  const lista: DefinicjaGrupy[] = [];
  for (const w of surowe) {
    if (!jestObiekt(w) || lista.length >= MAX_GRUP) continue;
    const id = tekst(w.id), nazwa = tekst(w.nazwa);
    if (!id || !nazwa || nazwa.length > MAX_NAZWA || ids.has(id)) continue;
    ids.add(id);
    lista.push({ id, nazwa });
  }
  if (lista.length === 0) return GRUPY_DOMYSLNE;
  const inne = lista.find((g) => g.id === ID_GRUPY_INNE) ?? { id: ID_GRUPY_INNE, nazwa: NAZWA_GRUPY_INNE };
  return [...lista.filter((g) => g.id !== ID_GRUPY_INNE), inne];
}
