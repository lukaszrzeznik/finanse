import type { IdKategorii } from './typy.ts';

/** Ikony domyślnych kategorii (jedno miejsce do zmiany). Kategorie własne dostają pierwszą literę nazwy. */
export const IKONY_KATEGORII: Record<IdKategorii, string> = {
  jedzenie: '🛒', restauracje: '🍽️', sport: '🏋️', rozrywka: '🎟️', transport: '🚗', subskrypcje: '🔁', dom: '🏠', ubezpieczenia: '🛡️',
  rozwoj: '🎓', zdrowie: '💊', ubrania: '👕', elektronika: '💻', uroda: '💄', zakupy: '🛍️', podroze: '✈️', osoby: '👤', inne: '•',
};
