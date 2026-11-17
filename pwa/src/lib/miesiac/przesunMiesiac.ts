export function przesunMiesiac(miesiac: string, n: number): string {
  const d = new Date(`${miesiac}-01T12:00:00`);
  d.setMonth(d.getMonth() + n);
  return d.toISOString().slice(0, 7);
}
