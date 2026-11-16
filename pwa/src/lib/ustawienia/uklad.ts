export const BLOKI_START=[['asystent','Asystent i sygnały'],['kapital','Majątek i przepływy'],['rachunki','Rachunki'],['platnosci','Nadchodzące płatności'],['rezerwa','Rezerwa i płynność'],['transakcje','Ostatnie transakcje']] as const;
export type BlokStart=typeof BLOKI_START[number][0];
export function parsujUklad(x:unknown):BlokStart[]{const znane=BLOKI_START.map(([id])=>id);const poprawne=Array.isArray(x)?x.filter((id):id is BlokStart=>znane.includes(id)):[];return [...new Set([...poprawne,...znane])];}
