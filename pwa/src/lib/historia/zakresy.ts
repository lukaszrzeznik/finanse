import type { ZakresHistorii } from './typy.ts';

export const ZAKRESY: [ZakresHistorii, string][] = [['miesiac', '1M'], ['kwartal', '3M'], ['pol', '6M'], ['rok', '1R'], ['wszystko', 'Całość']];
/** Liczba dni wstecz od dziś; null = bez ograniczenia. */
export const DNI_ZAKRESU: Record<ZakresHistorii, number | null> = { miesiac: 30, kwartal: 90, pol: 180, rok: 365, wszystko: null };
