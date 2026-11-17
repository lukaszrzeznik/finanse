import { FORMY_OKRESU } from './stale.ts';
import type { Granulacja } from './typy.ts';

/** "1 miesiąc", "3 miesiące", "5 miesięcy" (polska odmiana po liczebniku). */
export function odmianaOkresu(n: number, gran: Granulacja): string {
  const [jeden, kilka, wiele] = FORMY_OKRESU[gran];
  const forma = n === 1 ? jeden : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? kilka : wiele;
  return `${n} ${forma}`;
}
