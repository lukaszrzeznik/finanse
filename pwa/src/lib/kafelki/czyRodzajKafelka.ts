import { RODZAJE_KAFELKOW, type RodzajWlasnegoKafelka } from './typy.ts';

export const czyRodzajKafelka = (x: unknown): x is RodzajWlasnegoKafelka => RODZAJE_KAFELKOW.some((r) => r === x);
