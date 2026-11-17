import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { test } from 'node:test';

const KORZEN = join(import.meta.dirname, '..');

function pliki(katalog: string, rozszerzenia: string[]): string[] {
  return readdirSync(katalog).flatMap((nazwa) => {
    const sciezka = join(katalog, nazwa);
    if (nazwa === 'node_modules' || nazwa === 'dist') return [];
    if (statSync(sciezka).isDirectory()) return pliki(sciezka, rozszerzenia);
    return rozszerzenia.some((r) => nazwa.endsWith(r)) ? [sciezka] : [];
  });
}

const KOD = ['pwa/src', 'shared', 'supabase/functions'].flatMap((k) => pliki(join(KORZEN, k), ['.ts', '.tsx']));
const odczyt = (p: string) => readFileSync(p, 'utf8');
const nazwa = (p: string) => relative(KORZEN, p);
const bezKomentarzy = (kod: string) => kod.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');

function znajdz(wzorzec: RegExp, wyjatki: string[] = []): string[] {
  return KOD.filter((p) => !wyjatki.some((w) => nazwa(p).endsWith(w))).flatMap((p) =>
    bezKomentarzy(odczyt(p)).split('\n').flatMap((linia, i) => (wzorzec.test(linia) ? [`${nazwa(p)}:${i + 1}: ${linia.trim().slice(0, 90)}`] : [])));
}

test('zasady: w kodzie nie ma any ani wyłączania kontroli typów', () => {
  assert.deepEqual(znajdz(/(:\s*any\b|\bas any\b|<any>|\bany\[\]|\bany>|@ts-ignore|@ts-expect-error|@ts-nocheck)/), []);
});

test('zasady: dane z zewnątrz czytamy przez strażniki, bez rzutowania typów (poza "as const" i importami)', () => {
  assert.deepEqual(znajdz(/(?<!import\s.*)\bas (?!const\b)[A-Za-z\[{]/, []), []);
});

test('zasady: surowe kolory tylko w tokenach i palecie ustawień, nigdzie w komponentach ani w CSS komponentów', () => {
  const kolor = /#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b|rgba?\(\s*\d/;
  const wyjatki = ['ustawienia/stale.ts', 'ustawienia/kolorNaAkcencie.ts'];
  assert.deepEqual(znajdz(kolor, wyjatki).filter((l) => !l.includes('ustawienia/')), []);
  const css = pliki(join(KORZEN, 'pwa/src/styles/komponenty'), ['.css']).flatMap((p) => odczyt(p).split('\n').flatMap((l, i) => (kolor.test(l) ? [`${nazwa(p)}:${i + 1}`] : [])));
  assert.deepEqual(css, []);
});

test('zasady: żaden plik źródłowy aplikacji nie ma więcej niż 300 linii', () => {
  const za_dlugie = [...pliki(join(KORZEN, 'pwa/src'), ['.ts', '.tsx', '.css'])].flatMap((p) => {
    const n = odczyt(p).split('\n').length;
    return n > 300 ? [`${nazwa(p)}: ${n}`] : [];
  });
  assert.deepEqual(za_dlugie, []);
});
