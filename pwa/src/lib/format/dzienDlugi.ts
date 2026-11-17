export function dzienDlugi(iso: string): string {
  const d = new Date(`${iso}T12:00:00`);
  const roznica = Math.round((new Date(new Date().toDateString()).getTime() - new Date(d.toDateString()).getTime()) / 86_400_000);
  if (roznica === 0) return 'Dzisiaj';
  if (roznica === 1) return 'Wczoraj';
  return d.toLocaleDateString('pl-PL', { weekday: 'long', day: 'numeric', month: 'long' });
}
