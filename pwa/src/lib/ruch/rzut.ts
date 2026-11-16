import { WSP_RZUTU } from './ustawienia.ts';

/** Gdzie zatrzymałby się element puszczony z daną prędkością (px/s), jak przewijanie w iOS. */
export const rzut = (predkosc: number): number => ((predkosc / 1000) * 0.998) / (1 - 0.998) * WSP_RZUTU;
