import assert from 'node:assert/strict';
import { test } from 'node:test';
import { doStanuSynchronizacji } from '../pwa/src/lib/dane/doStanuSynchronizacji.ts';
import { kiedy } from '../pwa/src/lib/synchronizacja/kiedy.ts';
import { nastepneZgranie } from '../pwa/src/lib/synchronizacja/nastepneZgranie.ts';
import { opisStanu } from '../pwa/src/lib/synchronizacja/opisStanu.ts';
import type { StanSynchronizacji } from '../pwa/src/lib/synchronizacja/typy.ts';

const TERAZ = new Date('2026-11-17T11:00:00Z'); // 12:00 w Warszawie (zima, UTC+1)
const stan = (nad: Partial<StanSynchronizacji> = {}): StanSynchronizacji => ({ ostatniOdczyt: '2026-11-17T06:05:00Z', ostatniWynik: 'ok', zgodaDo: '2027-02-01T00:00:00Z', ...nad });

test('następne zgranie: najbliższa godzina crona (06/13/20 UTC), po 20 UTC dopiero jutro o 06', () => {
  assert.equal(nastepneZgranie(new Date('2026-11-17T11:00:00Z')).toISOString(), '2026-11-17T13:00:00.000Z');
  assert.equal(nastepneZgranie(new Date('2026-11-17T13:00:00Z')).toISOString(), '2026-11-17T20:00:00.000Z'); // dokładnie o czasie: następne
  assert.equal(nastepneZgranie(new Date('2026-11-17T21:30:00Z')).toISOString(), '2026-11-18T06:00:00.000Z');
  assert.equal(nastepneZgranie(new Date('2026-12-31T23:00:00Z')).toISOString(), '2027-01-01T06:00:00.000Z');
});

test('kiedy: dziś, wczoraj, jutro i data, w czasie Warszawy (także na przełomie doby)', () => {
  assert.equal(kiedy(new Date('2026-11-17T06:05:00Z'), TERAZ), 'dziś 07:05');
  assert.equal(kiedy(new Date('2026-11-16T20:40:00Z'), TERAZ), 'wczoraj 21:40');
  assert.equal(kiedy(new Date('2026-11-18T06:00:00Z'), TERAZ), 'jutro 07:00');
  assert.match(kiedy(new Date('2026-11-10T06:00:00Z'), TERAZ), /^10\.11 07:00$/);
  assert.equal(kiedy(new Date('2026-11-17T23:30:00Z'), TERAZ), 'jutro 00:30'); // 23:30 UTC to już 00:30 następnego dnia w Warszawie
});

test('stan: wszystko w porządku daje poziom ok, ostatnie i następne zgranie, bez ostrzeżenia', () => {
  const o = opisStanu(stan(), TERAZ);
  assert.equal(o.poziom, 'ok');
  assert.equal(o.tekst, 'Zgrano dziś 07:05 · następne ok. dziś 14:00');
  assert.equal(o.ostrzezenie, null);
});

test('stan: długo bez udanego zgrania lub nieudana ostatnia próba to „uwaga”', () => {
  assert.equal(opisStanu(stan({ ostatniOdczyt: '2026-11-16T10:00:00Z' }), TERAZ).poziom, 'uwaga');
  assert.match(opisStanu(stan({ ostatniOdczyt: '2026-11-16T10:00:00Z' }), TERAZ).ostrzezenie ?? '', /nieaktualne/);
  const nieudane = opisStanu(stan({ ostatniWynik: 'blad' }), TERAZ);
  assert.equal(nieudane.poziom, 'uwaga');
  assert.match(nieudane.ostrzezenie ?? '', /nie udała się/);
});

test('zgoda: wygasa za 5 dni, jutro (liczba pojedyncza) i za 30 dni', () => {
  assert.match(opisStanu(stan({ zgodaDo: '2026-11-22T11:00:00Z' }), TERAZ).ostrzezenie ?? '', /za 5 dni/);
  assert.match(opisStanu(stan({ zgodaDo: '2026-11-18T09:00:00Z' }), TERAZ).ostrzezenie ?? '', /za 1 dzień/);
  assert.equal(opisStanu(stan({ zgodaDo: '2026-12-17T11:00:00Z' }), TERAZ).ostrzezenie, null);
  assert.equal(opisStanu(stan({ zgodaDo: '2026-11-22T11:00:00Z' }), TERAZ).poziom, 'uwaga');
});

test('zgoda wygasła albo jej brak: poziom „blad” z prośbą o ponowne połączenie banku', () => {
  const wygasla = opisStanu(stan({ zgodaDo: '2026-11-17T10:59:00Z' }), TERAZ);
  assert.equal(wygasla.poziom, 'blad');
  assert.match(wygasla.ostrzezenie ?? '', /wygasła/);
  const brak = opisStanu(stan({ zgodaDo: null }), TERAZ);
  assert.equal(brak.poziom, 'blad');
  assert.match(brak.ostrzezenie ?? '', /Brak aktywnej zgody/);
});

test('stan: nigdy nie zgrano — czytelny komunikat zamiast pustki', () => {
  assert.equal(opisStanu(stan({ ostatniOdczyt: null }), TERAZ).tekst, 'Dane z banku nie były jeszcze zgrane');
  assert.equal(opisStanu(stan({ ostatniOdczyt: null }), TERAZ).poziom, 'uwaga');
});

test('strażnik odpowiedzi funkcji bazy: poprawny wiersz, śmieci i niepoprawne daty dają null lub puste pola', () => {
  assert.deepEqual(doStanuSynchronizacji({ ostatni_odczyt: '2026-11-17T06:05:00+00:00', ostatni_wynik: 'ok', zgoda_do: '2027-02-01T00:00:00+00:00' }), { ostatniOdczyt: '2026-11-17T06:05:00+00:00', ostatniWynik: 'ok', zgodaDo: '2027-02-01T00:00:00+00:00' });
  assert.equal(doStanuSynchronizacji(undefined), null);
  assert.equal(doStanuSynchronizacji('x'), null);
  assert.deepEqual(doStanuSynchronizacji({ ostatni_odczyt: 'wczoraj', zgoda_do: 5 }), { ostatniOdczyt: null, ostatniWynik: null, zgodaDo: null });
});
