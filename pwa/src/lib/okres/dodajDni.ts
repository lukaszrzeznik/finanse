/** Dodaje dni do daty RRRR-MM-DD (w UTC, więc bez przesunięć przy zmianie czasu). */
export function dodajDni(iso: string, n: number): string {
  const [r = 0, m = 1, d = 1] = iso.split('-').map(Number);
  return new Date(Date.UTC(r, m - 1, d + n)).toISOString().slice(0, 10);
}
