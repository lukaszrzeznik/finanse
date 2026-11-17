import { odmianaLat } from './odmianaLat.ts';

/** "13 lat i 5 mies.", "22 lata", "8 mies." */
export function sformatujCzas(miesiace: number): string {
  if (miesiace <= 0) return '0 mies.';
  const lata = Math.floor(miesiace / 12);
  const reszta = miesiace % 12;
  if (lata === 0) return `${reszta} mies.`;
  if (reszta === 0) return `${lata} ${odmianaLat(lata)}`;
  return `${lata} ${odmianaLat(lata)} i ${reszta} mies.`;
}
