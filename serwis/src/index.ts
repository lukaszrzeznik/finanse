import { writeFileSync } from 'node:fs';
import { otworzBaze } from './baza.ts';
import { uruchomHarmonogram } from './harmonogram.ts';
import { wczytajKonfiguracje } from './konfiguracja.ts';
import { wykonajKopie, odczytajKopie } from './kopiaZapasowa.ts';
import { migawkaDzis } from './migawkaDzis.ts';
import { odtworzHistorie } from './odtworzHistorie.ts';

const [polecenie = 'serwer', argument] = process.argv.slice(2);
const konf = wczytajKonfiguracje(process.env);

if (polecenie === 'odszyfruj') {
  if (!argument) throw new Error('Użycie: odszyfruj <plik.fwk> [wyjście.jsonl]');
  const tresc = await odczytajKopie(argument, konf.klucz);
  if (process.argv[4]) writeFileSync(process.argv[4], tresc, { mode: 0o600 }); else process.stdout.write(tresc);
  process.exit(0);
}

const baza = otworzBaze(konf);
const migawka = (t: Date) => migawkaDzis(baza, t);
const kopia = (t: Date) => wykonajKopie(baza, konf.klucz, konf.katalogKopii, konf.ileKopii, t);

if (polecenie === 'migawka') console.log(await migawka(new Date()));
else if (polecenie === 'odtworz') console.log(await odtworzHistorie(baza));
else if (polecenie === 'kopia') console.log(await kopia(new Date()));
else if (polecenie === 'serwer') {
  const stop = uruchomHarmonogram([
    { nazwa: 'migawka', ...konf.godzinaMigawki, uruchom: migawka },
    { nazwa: 'kopia', ...konf.godzinaKopii, uruchom: kopia },
  ]);
  const zamknij = () => { stop(); void baza.end().then(() => process.exit(0)); };
  process.on('SIGTERM', zamknij); process.on('SIGINT', zamknij);
  console.log('Serwis finanse uruchomiony');
  await new Promise(() => {});
} else throw new Error(`Nieznane polecenie "${polecenie}" (serwer|migawka|odtworz|kopia|odszyfruj)`);
await baza.end();
