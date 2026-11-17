export const nazwaMiesiaca = (m: string): string => new Date(`${m}-01T12:00:00`).toLocaleDateString('pl-PL', { month: 'long', year: 'numeric' });
