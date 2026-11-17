/** "RRRR-MM" -> { rok, numer } (numer 1..12); błędny format daje NaN, nigdy nie rzuca. */
export function rozbijMiesiac(miesiac: string): { rok: number; numer: number } {
  const [rok = '', numer = ''] = miesiac.split('-');
  return { rok: Number(rok), numer: Number(numer) };
}
