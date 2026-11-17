import { DEFINICJE_KAFELKOW } from './stale.ts';
import type { IdKafelkaSystemowego } from './typy.ts';

/** Jedyne źródło nazwy kafelka: ta sama w liście układu i w nagłówku kafelka. */
export const nazwaKafelka = (id: IdKafelkaSystemowego): string => DEFINICJE_KAFELKOW.find(([k]) => k === id)?.[1] ?? id;
