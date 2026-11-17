import type { Okres } from './typy.ts';

const dataUtc = (iso: string): Date => {
  const [r = 0, m = 1, d = 1] = iso.split('-').map(Number);
  return new Date(Date.UTC(r, m - 1, d));
};
const miesiacKrotki = (d: Date) => d.toLocaleDateString('pl-PL', { month: 'short', timeZone: 'UTC' }).replace('.', '');

/** "17–23 lis 2026", "Listopad 2026" albo "2026". */
export function etykietaOkresu(o: Okres): string {
  const od = dataUtc(o.od);
  const doDnia = dataUtc(o.do);
  if (o.gran === 'rok') return String(od.getUTCFullYear());
  if (o.gran === 'miesiac') {
    const nazwa = od.toLocaleDateString('pl-PL', { month: 'long', timeZone: 'UTC' });
    return `${nazwa.charAt(0).toUpperCase()}${nazwa.slice(1)} ${od.getUTCFullYear()}`;
  }
  const rok = doDnia.getUTCFullYear();
  if (od.getUTCMonth() === doDnia.getUTCMonth()) return `${od.getUTCDate()}–${doDnia.getUTCDate()} ${miesiacKrotki(doDnia)} ${rok}`;
  return `${od.getUTCDate()} ${miesiacKrotki(od)} – ${doDnia.getUTCDate()} ${miesiacKrotki(doDnia)} ${rok}`;
}

/** Krótka etykieta osi wykresu: dzień i miesiąc początku tygodnia, skrót miesiąca albo rok. */
export function etykietaKrotka(o: Okres): string {
  const od = dataUtc(o.od);
  if (o.gran === 'rok') return String(od.getUTCFullYear());
  if (o.gran === 'miesiac') return miesiacKrotki(od);
  return `${od.getUTCDate()} ${miesiacKrotki(od)}`;
}
