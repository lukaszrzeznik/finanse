/** Ile dni od `a` do `b` (daty RRRR-MM-DD); ujemne, gdy b jest wcześniej. */
export function roznicaDni(a: string, b: string): number {
  const ms = (iso: string) => {
    const [r = 0, m = 1, d = 1] = iso.split('-').map(Number);
    return Date.UTC(r, m - 1, d);
  };
  return Math.round((ms(b) - ms(a)) / 86_400_000);
}
