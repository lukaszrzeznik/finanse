/** Liczba z przedziału [0, max]; nie-liczba daje wartość domyślną. */
export const ogranicz = (x: unknown, max: number, domyslna: number): number => (typeof x === 'number' && Number.isFinite(x) ? Math.min(max, Math.max(0, x)) : domyslna);
