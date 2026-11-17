import { PUSTY_KREDYT } from './stale.ts';
import type { ParametryKredytu } from './typy.ts';

/** Kredyt użytkownika; bez zapisu pusty: aplikacja nie pokazuje zmyślonych liczb, dopóki użytkownik sam ich nie wpisze. */
export const wybierzKredyt = (zapisany: ParametryKredytu | null): ParametryKredytu => zapisany ?? PUSTY_KREDYT;
