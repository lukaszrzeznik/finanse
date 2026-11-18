import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Konto, Transakcja } from '../pwa/src/lib/dane/typy.ts';
import { KATEGORIE_DOMYSLNE } from '../pwa/src/lib/kategorie/domyslne.ts';
import { kategoria } from '../pwa/src/lib/kategorie/kategoria.ts';
import { kategorieOkresu } from '../pwa/src/lib/okres/kategorieOkresu.ts';

const k = (kontrahent: string, opis = ''): string => kategoria({ kontrahent, opis }, KATEGORIE_DOMYSLNE, []);
const karta = (sklep: string, miasto = 'RZESZOW'): string => kategoria({ kontrahent: '', opis: `${sklep}  ${miasto} POL 2026-11-10` }, KATEGORIE_DOMYSLNE, []);

test('kategorie domyślne: identyfikatory są unikalne, "Inne" jest ostatnie, a podział jest drobny', () => {
  const ids = KATEGORIE_DOMYSLNE.map((x) => x.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(ids.at(-1), 'inne');
  assert.ok(ids.length >= 15);
});

test('kategorie domyślne: sprzedawcy z prawdziwych danych trafiają do właściwych, drobnych kategorii', () => {
  assert.equal(karta('MEDICOVERSPORT.PL/PAKI'), 'sport');
  assert.equal(k('Medicover Warszawa'), 'zdrowie');
  assert.equal(karta('LEGEND BARBER SHOP'), 'uroda');
  assert.equal(k('WARTA'), 'ubezpieczenia');
  assert.equal(k('akademia.anitaambrozy.pl', '/OPT/X Webinar online akademia.anitaambrozy.pl'), 'rozwoj');
  assert.equal(karta('FIREFLIES.AI', 'FIREFLIES.AI'), 'subskrypcje');
  assert.equal(karta('ZARA CH MILLENIUM HALL'), 'ubrania');
  assert.equal(karta('SPORTSDIRECT COM'), 'ubrania');
  assert.equal(karta('EPARK SESSION40993248'), 'transport');
  assert.equal(karta('DONER KING SPOT'), 'restauracje');
  assert.equal(karta('THE VIEW CAFE'), 'restauracje');
  assert.equal(karta('HOTEL NOWY DWOR - SPA'), 'podroze');
  assert.equal(karta('ELECLERC'), 'jedzenie');
  assert.equal(k('Bar mleczny Pod Lipą'), 'restauracje');
  assert.equal(k('Media Expert Rzeszów'), 'elektronika');
  assert.equal(karta('RUBIN CLUB'), 'rozrywka');
  assert.equal(k('Jan Kowalski', 'Przelew na telefon'), 'osoby');
  assert.equal(k('Jan Kowalski', 'za coś nieznanego'), 'inne');
});

test('kategorie okresu: wszystkie kategorie z sumą, udziałem i zmianą względem poprzedniego okresu', () => {
  const konta: Konto[] = [{ uid: 'k', nazwa: 'Moje', ibanKoniec: '0', waluta: 'PLN', saldo: 0, saldoData: null }];
  let n = 0;
  const t = (data: string, kwota: number, kontrahent: string): Transakcja => ({ id: `t${++n}`, kontoUid: 'k', data, kwota, kontrahent, opis: '', status: 'BOOK' });
  const dane = [t('2026-10-05', -100, 'Biedronka'), t('2026-11-05', -150, 'Biedronka'), t('2026-11-06', -50, 'Netflix'), t('2026-11-07', 900, 'Firma')];
  const wynik = kategorieOkresu(dane, konta, { gran: 'miesiac', od: '2026-11-01', do: '2026-11-30' }, '2026-12-15', KATEGORIE_DOMYSLNE, []);
  assert.deepEqual(wynik.map((w) => [w.kategoria, w.suma, w.poprzednio]), [['jedzenie', 150, 100], ['subskrypcje', 50, 0]]);
  assert.equal(wynik[0]?.procent, 50);
  assert.equal(Math.round((wynik[0]?.udzial ?? 0) * 100), 75);
});

test('kolejność słów kluczowych: Google Play to subskrypcje (nie "Dom"), "Fitness Club" to sport (nie rozrywka), "netto" w opisie nie kategoryzuje', () => {
  assert.equal(k('GOOGLE PLAY'), 'subskrypcje');
  assert.equal(k('Fitness Club Rzeszów'), 'sport');
  assert.equal(k('Faktura 123', 'kwota netto 1000'), 'inne');
  assert.equal(k('Sklep', 'zapłacono dwa dni temu'), 'inne');
});

test('kategorie okresu: kategoria z wydatkami tylko w poprzednim okresie jest widoczna (spadek do zera), więc suma poprzednia grupy jest pełna', () => {
  const konta: Konto[] = [{ uid: 'k', nazwa: 'Moje', ibanKoniec: '0', waluta: 'PLN', saldo: 0, saldoData: null }];
  const t = (data: string, kwota: number, kontrahent: string): Transakcja => ({ id: `${data}${kontrahent}`, kontoUid: 'k', data, kwota, kontrahent, opis: '', status: 'BOOK' });
  const dane = [t('2026-10-05', -100, 'Netflix'), t('2026-10-06', -50, 'Biedronka'), t('2026-11-06', -50, 'Biedronka')];
  const wynik = kategorieOkresu(dane, konta, { gran: 'miesiac', od: '2026-11-01', do: '2026-11-30' }, '2026-12-15', KATEGORIE_DOMYSLNE, []);
  assert.deepEqual(wynik.map((w) => [w.kategoria, w.suma, w.poprzednio]), [['jedzenie', 50, 50], ['subskrypcje', 0, 100]]);
  assert.equal(wynik[1]?.procent, -100);
});
