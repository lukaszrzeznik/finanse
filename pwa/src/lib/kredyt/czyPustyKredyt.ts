import type { ParametryKredytu } from './typy.ts';

export const czyPustyKredyt = (k: ParametryKredytu): boolean => k.pozostalyKapital <= 0;
