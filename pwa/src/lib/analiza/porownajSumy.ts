import type { SumyMiesiaca, Zmiany } from './typy.ts';
import { zmianaProcentowa } from './zmianaProcentowa.ts';

/** Zmiany wpływów, wydatków (wielkość bezwzględna) i bilansu względem okresu odniesienia. */
export const porownajSumy = (teraz: SumyMiesiaca, odniesienie: SumyMiesiaca): Zmiany => ({
  wplywy: zmianaProcentowa(teraz.wplywy, odniesienie.wplywy),
  wydatki: zmianaProcentowa(Math.abs(teraz.wydatki), Math.abs(odniesienie.wydatki)),
  bilans: zmianaProcentowa(teraz.bilans, odniesienie.bilans),
});
