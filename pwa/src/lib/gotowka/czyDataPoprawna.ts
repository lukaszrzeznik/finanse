/** Sprawdza format RRRR-MM-DD i istnienie dnia w kalendarzu (np. 2026-02-31 jest błędne). */
export function czyDataPoprawna(iso: string): boolean {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return false;
  const [r, mi, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const data = new Date(Date.UTC(r, mi - 1, d));
  return data.getUTCFullYear() === r && data.getUTCMonth() === mi - 1 && data.getUTCDate() === d;
}
