import { kolejneUruchomienie } from './kolejneUruchomienie.ts';

type Zadanie = { nazwa: string; godzina: number; minuta: number; uruchom: (teraz: Date) => Promise<unknown> };

/** Prosta pętla dobowa: czeka do najbliższej godziny zadania (czas Warszawy), uruchamia, błąd zadania loguje i nie zatrzymuje pętli. */
export function uruchomHarmonogram(zadania: Zadanie[], log: (t: string) => void = console.log): () => void {
  const czasomierze: NodeJS.Timeout[] = [];
  let zatrzymany = false;
  const planuj = (z: Zadanie) => {
    const kiedy = kolejneUruchomienie(new Date(), z.godzina, z.minuta);
    log(`[${z.nazwa}] następne uruchomienie ${kiedy.toISOString()}`);
    czasomierze.push(setTimeout(async () => {
      try { log(`[${z.nazwa}] ok: ${JSON.stringify(await z.uruchom(new Date()))}`); }
      catch (e) { log(`[${z.nazwa}] BŁĄD: ${e instanceof Error ? e.message : 'nieznany'}`); }
      if (!zatrzymany) planuj(z);
    }, Math.max(1000, kiedy.getTime() - Date.now())));
  };
  zadania.forEach(planuj);
  return () => { zatrzymany = true; czasomierze.forEach(clearTimeout); };
}
