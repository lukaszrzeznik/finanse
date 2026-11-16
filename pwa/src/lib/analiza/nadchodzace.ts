import { dataIso } from './dataIso.ts';
import type { Cykliczna } from './typy.ts';

export const nadchodzace = (c: Cykliczna[], dzis: Date, dni = 14): Cykliczna[] => {
  const granica = dataIso(new Date(dzis.getFullYear(), dzis.getMonth(), dzis.getDate() + dni));
  return c.filter((x) => x.nastepna <= granica);
};
