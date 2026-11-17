import { DOMYSLNY_KREDYT, PUSTY_KREDYT } from './stale.ts';
import type { ParametryKredytu } from './typy.ts';

/** Kredyt użytkownika; bez zapisu: przykładowy w trybie demo, pusty (bez zmyślonych liczb) w trybie rzeczywistym. */
export const wybierzKredyt = (zapisany: ParametryKredytu | null, demo: boolean): ParametryKredytu => zapisany ?? (demo ? DOMYSLNY_KREDYT : PUSTY_KREDYT);
