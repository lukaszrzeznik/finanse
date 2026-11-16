import assert from 'node:assert/strict';
import { test } from 'node:test';
import { kolorNaAkcencie } from '../pwa/src/lib/ustawienia/kolorNaAkcencie.ts';
import { parsujUstawienia } from '../pwa/src/lib/ustawienia/parsujUstawienia.ts';
import { DOMYSLNE } from '../pwa/src/lib/ustawienia/stale.ts';

test('śmieci i brak danych dają ustawienia domyślne', () => {
  for (const x of [null, undefined, 42, 'tekst', [], {}]) assert.deepEqual(parsujUstawienia(x), DOMYSLNE);
});

test('poprawne pola są zachowane, błędne wracają do domyślnych (każde osobno)', () => {
  const u = parsujUstawienia({ akcent: '#112233', aura: 0.5, szklo: 'dużo', gestosc: 'luzna', horyzontNadchodzacych: 30, sekcje: { lista: false, kategorie: 'tak' } });
  assert.equal(u.akcent, '#112233');
  assert.equal(u.aura, 0.5);
  assert.equal(u.szklo, DOMYSLNE.szklo);
  assert.equal(u.gestosc, 'luzna');
  assert.equal(u.horyzontNadchodzacych, 30);
  assert.equal(u.sekcje.lista, false);
  assert.equal(u.sekcje.kategorie, true);
});

test('akcent musi być #RRGGBB, mnożniki są ograniczone, nieznany horyzont wraca do domyślnego', () => {
  assert.equal(parsujUstawienia({ akcent: 'czerwony' }).akcent, null);
  assert.equal(parsujUstawienia({ akcent: '#fff' }).akcent, null);
  assert.equal(parsujUstawienia({ aura: 99 }).aura, 1.5);
  assert.equal(parsujUstawienia({ szklo: -3 }).szklo, 0);
  assert.equal(parsujUstawienia({ horyzontNadchodzacych: 5 }).horyzontNadchodzacych, DOMYSLNE.horyzontNadchodzacych);
});

test('tekst na akcencie: ciemny na jasnym, biały na ciemnym', () => {
  assert.equal(kolorNaAkcencie('#B6F36A'), '#0A0C10');
  assert.equal(kolorNaAkcencie('#1E3A8A'), '#FFFFFF');
  assert.equal(kolorNaAkcencie('nie-kolor'), '#0A0C10');
});

test('motyw jest niezależny od systemu, stare ustawienia zachowują tryb systemowy', () => {
 assert.equal(parsujUstawienia({motyw:'jasny'}).motyw,'jasny');
 assert.equal(parsujUstawienia({motyw:'ciemny'}).motyw,'ciemny');
 assert.equal(parsujUstawienia({motyw:'nieznany'}).motyw,'systemowy');
});
test('indywidualne kategorie pozycji są walidowane i zachowane po ponownym odczycie', () => {
 const u = parsujUstawienia({kategoriePozycji:{abc:'jedzenie',bad:42,empty:''}});
 assert.deepEqual(u.kategoriePozycji,{abc:'jedzenie'});
 assert.deepEqual(parsujUstawienia(JSON.parse(JSON.stringify(u))).kategoriePozycji,{abc:'jedzenie'});
});
