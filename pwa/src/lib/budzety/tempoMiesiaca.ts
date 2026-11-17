import { rozbijMiesiac } from '../miesiac/rozbijMiesiac.ts';
import type { Tempo } from './typy.ts';

/** Jaka część miesiąca minęła (0..1) i ile dni zostało (z dzisiejszym). Miesiąc przeszły = 1, przyszły = 0. */
export function tempoMiesiaca(miesiac: string, dzis: Date): Tempo {
  const { rok: r, numer: m } = rozbijMiesiac(miesiac);
  const dni = new Date(r, m, 0).getDate();
  const teraz = dzis.getFullYear() * 12 + dzis.getMonth();
  const wybrany = r * 12 + (m - 1);
  if (wybrany < teraz) return { udzial: 1, dniPozostalo: 0 };
  if (wybrany > teraz) return { udzial: 0, dniPozostalo: dni };
  return { udzial: dzis.getDate() / dni, dniPozostalo: dni - dzis.getDate() + 1 };
}
