import { mkdir, readdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { gunzipSync, gzipSync } from 'node:zlib';
import { dzienWarszawski } from './dzienWarszawski.ts';
import type { Baza } from './typy.ts';
import { odszyfruj, zaszyfruj } from './szyfr.ts';

/** Tabele objęte kopią: dane użytkownika, bez sekretów banku (bank_sesje, bank_autoryzacje) i bez uprawnień (dostep). */
export const TABELE_KOPII = ['konta', 'transakcje', 'pozycje_reczne', 'budzety_kategorii', 'ustawienia_aplikacji', 'migawki_sald'] as const;
const WZORZEC = /^kopia-\d{4}-\d{2}-\d{2}\.fwk$/;

/** Serializuje tabele do JSONL (jedna linia = {tabela, wiersz}); nazwy tabel są stałą listą, nie wejściem. */
export async function zbierzWiersze(baza: Baza): Promise<string> {
  const linie: string[] = [];
  for (const tabela of TABELE_KOPII) {
    const w = await baza.query<{ j: unknown }>(`select row_to_json(t) as j from public.${tabela} t`);
    for (const wiersz of w.rows) linie.push(JSON.stringify({ tabela, wiersz: wiersz.j }));
  }
  return linie.join('\n') + '\n';
}

/** Zapisuje zaszyfrowaną kopię dnia (przez plik tymczasowy), weryfikuje odczytem i usuwa najstarsze ponad limit. Zwraca nazwę pliku. */
export async function wykonajKopie(baza: Baza, klucz: Buffer, katalog: string, ile: number, teraz: Date): Promise<string> {
  await mkdir(katalog, { recursive: true });
  const tresc = Buffer.from(await zbierzWiersze(baza));
  const nazwa = `kopia-${dzienWarszawski(teraz)}.fwk`;
  const tmp = join(katalog, `${nazwa}.tmp`);
  await writeFile(tmp, zaszyfruj(gzipSync(tresc), klucz), { mode: 0o600 });
  const sprawdzone = gunzipSync(odszyfruj(await readFile(tmp), klucz));
  if (!sprawdzone.equals(tresc)) { await rm(tmp); throw new Error('Weryfikacja kopii nie powiodła się'); }
  await rename(tmp, join(katalog, nazwa));
  const pliki = (await readdir(katalog)).filter((p) => WZORZEC.test(p)).sort();
  for (const stary of pliki.slice(0, Math.max(0, pliki.length - ile))) await rm(join(katalog, stary));
  return nazwa;
}

/** Odczytuje kopię do JSONL (do ręcznego przywrócenia). */
export async function odczytajKopie(plik: string, klucz: Buffer): Promise<string> {
  return gunzipSync(odszyfruj(await readFile(plik), klucz)).toString('utf8');
}
