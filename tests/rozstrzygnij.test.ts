import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Konto, Transakcja } from '../pwa/src/lib/dane/typy.ts';
import { KATEGORIE_DOMYSLNE } from '../pwa/src/lib/kategorie/domyslne.ts';
import { kategoria } from '../pwa/src/lib/kategorie/kategoria.ts';
import { kluczSprzedawcy } from '../pwa/src/lib/kategorie/kluczSprzedawcy.ts';
import { rozstrzygnij } from '../pwa/src/lib/kategorie/rozstrzygnij.ts';
import type { Regula } from '../pwa/src/lib/kategorie/typy.ts';

const konta: Konto[] = [{ uid: 'k', nazwa: 'Moje konto', ibanKoniec: '0000', waluta: 'PLN', saldo: 0, saldoData: null }];
let n = 0;
const t = (kontrahent: string, opis: string, kwota = -10): Transakcja => ({ id: `t${++n}`, kontoUid: 'k', data: '2026-11-10', kwota, kontrahent, opis, status: 'BOOK' });
const karta = (sklep: string, miasto = 'LODZ'): Transakcja => t('', `${sklep}  ${miasto} POL 2026-11-09`);

test('klucz sprzedawcy: kontrahent, a przy karcie nazwa sklepu bez numerów oddziałów i miasta', () => {
  assert.equal(kluczSprzedawcy({ kontrahent: 'Jan Kowalski', opis: 'x' }), 'jan kowalski');
  assert.equal(kluczSprzedawcy({ kontrahent: '', opis: 'ZIELONY SKLEP 0452 12  LODZ POL 2026-11-09' }), 'zielony sklep');
  assert.equal(kluczSprzedawcy({ kontrahent: '', opis: 'Przelew na telefon Od: 1 Do: 2' }), '');
});

test('reguła użytkownika działa na płatności kartą (klucz z opisu), także wstecz', () => {
  const reguly: Regula[] = [{ kontrahent: 'zielony sklep', kategoria: 'zakupy' }];
  assert.equal(kategoria(karta('ZIELONY SKLEP 0452 12'), KATEGORIE_DOMYSLNE, reguly), 'zakupy');
  assert.equal(kategoria(karta('ZIELONY SKLEP 0999'), KATEGORIE_DOMYSLNE, []), 'inne');
});

test('uczenie: słowo wspólne dla dwóch znanych sprzedawców z jednej kategorii kategoryzuje nowego sprzedawcę', () => {
  const reguly: Regula[] = [{ kontrahent: 'kwiatek market', kategoria: 'dom' }, { kontrahent: 'kwiatek hurt', kategoria: 'dom' }];
  const wynik = rozstrzygnij([karta('KWIATEK MARKET 1'), karta('KWIATEK HURT 2'), karta('KWIATEK OUTLET 3')], konta, KATEGORIE_DOMYSLNE, reguly);
  assert.deepEqual(wynik.auto.map((g) => [g.klucz, g.kategoria]), [['kwiatek outlet', 'dom']]);
  assert.deepEqual(wynik.reguly, [{ kontrahent: 'kwiatek outlet', kategoria: 'dom' }]);
  assert.equal(wynik.nieznane.length, 0);
});

test('uczenie: jedno znane powiązanie to tylko podpowiedź, nie automat', () => {
  const reguly: Regula[] = [{ kontrahent: 'kwiatek market', kategoria: 'dom' }];
  const wynik = rozstrzygnij([karta('KWIATEK MARKET 1'), karta('KWIATEK OUTLET 3')], konta, KATEGORIE_DOMYSLNE, reguly);
  assert.equal(wynik.auto.length, 0);
  assert.deepEqual(wynik.nieznane.map((g) => [g.klucz, g.kategoria]), [['kwiatek outlet', 'dom']]);
});

test('uczenie: słowo spotykane w różnych kategoriach nie daje automatu', () => {
  const reguly: Regula[] = [{ kontrahent: 'centrum a', kategoria: 'dom' }, { kontrahent: 'centrum b', kategoria: 'zakupy' }];
  const wynik = rozstrzygnij([karta('CENTRUM A'), karta('CENTRUM B'), karta('CENTRUM NOWE')], konta, KATEGORIE_DOMYSLNE, reguly);
  assert.equal(wynik.auto.length, 0);
  assert.equal(wynik.nieznane[0]?.klucz, 'centrum nowe');
});

test('uczenie: nazwy miejscowości z kart nie są dowodem', () => {
  const reguly: Regula[] = [{ kontrahent: 'sklep alfa lodz', kategoria: 'dom' }, { kontrahent: 'sklep beta lodz', kategoria: 'dom' }];
  const dane = [karta('SKLEP ALFA LODZ', 'LODZ'), karta('SKLEP BETA LODZ', 'LODZ'), karta('KLUB LODZ', 'LODZ')];
  assert.equal(rozstrzygnij(dane, konta, KATEGORIE_DOMYSLNE, reguly).auto.length, 0);
});

test('reguła do "Inne" zamyka sprawę: sprzedawca nie wraca do ręcznego rozstrzygania', () => {
  const wynik = rozstrzygnij([karta('DZIWNY PUNKT 5')], konta, KATEGORIE_DOMYSLNE, [{ kontrahent: 'dziwny punkt', kategoria: 'inne' }]);
  assert.deepEqual([wynik.auto.length, wynik.nieznane.length], [0, 0]);
});

test('nieznany sprzedawca trafia do ręcznej listy z sumą i liczbą wydatków; wpływy i przelewy własne są pomijane', () => {
  const dane = [karta('NIEZNANY KIOSK 1', 'LODZ'), karta('NIEZNANY KIOSK 2', 'LODZ'), t('Wypłata', 'umowa', 5000), t('Moje konto', 'przelew', -100)];
  const wynik = rozstrzygnij(dane, konta, KATEGORIE_DOMYSLNE, []);
  assert.equal(wynik.nieznane.length, 1);
  assert.deepEqual([wynik.nieznane[0]?.klucz, wynik.nieznane[0]?.ile, wynik.nieznane[0]?.suma], ['nieznany kiosk', 2, 20]);
});

test('słowa kluczowe nie są dowodem: dwóch sprzedawców dopasowanych tylko słowem kluczowym nie uczy trzeciego', () => {
  const dane = [karta('BARBARA KOWALSKA 1'), karta('BARBARA KOWALSKA 2'), karta('KOWALSKA ANNA')];
  assert.equal(rozstrzygnij(dane, konta, KATEGORIE_DOMYSLNE, []).auto.length, 0);
});

test('reguła wskazująca usuniętą kategorię nie rozstrzyga: sprzedawca wraca do ręcznej listy', () => {
  const wynik = rozstrzygnij([karta('STARY PUNKT 7')], konta, KATEGORIE_DOMYSLNE, [{ kontrahent: 'stary punkt', kategoria: 'nie-ma-takiej' }]);
  assert.deepEqual(wynik.nieznane.map((g) => g.klucz), ['stary punkt']);
});

test('nieaktualna reguła użytkownika (usunięta kategoria) nie zasłania reguły ani słowa kluczowego', () => {
  const reguly: Regula[] = [{ kontrahent: 'biedronka', kategoria: 'nie-ma-takiej' }, { kontrahent: 'biedronka', kategoria: 'zakupy' }];
  assert.equal(kategoria(karta('BIEDRONKA 12'), KATEGORIE_DOMYSLNE, reguly), 'zakupy');
  assert.equal(kategoria(karta('BIEDRONKA 12'), KATEGORIE_DOMYSLNE, [{ kontrahent: 'biedronka', kategoria: 'nie-ma-takiej' }]), 'jedzenie');
});

test('sprzedawca, którego część wydatków łapie słowo kluczowe, nie dostaje reguły automatycznej (tylko podpowiedź)', () => {
  const reguly: Regula[] = [{ kontrahent: 'kwiatek market', kategoria: 'dom' }, { kontrahent: 'kwiatek hurt', kategoria: 'dom' }];
  const dane = [t('', 'KWIATEK OUTLET 3  LODZ POL 2026-11-09'), t('', 'KWIATEK OUTLET 3  PIZZA POL 2026-11-08'), karta('KWIATEK MARKET 1'), karta('KWIATEK HURT 2')];
  const wynik = rozstrzygnij(dane, konta, KATEGORIE_DOMYSLNE, reguly);
  assert.equal(wynik.auto.length, 0);
});

/** Jak u użytkownika: kategorie domyślne plus własne bez słów kluczowych (decyduje wiedza o sprzedawcach, nie słowa). */
const wszystkie = [...KATEGORIE_DOMYSLNE.filter((k) => k.id !== 'osoby' && k.id !== 'sauna-i-wellness'), { id: 'sauna-i-wellness', nazwa: 'Sauna i wellness', slowa: [] }, { id: 'osoby', nazwa: 'Przelewy do osób', slowa: [] }];
const podpowiedz = (tr: Transakcja, kategorie = wszystkie) => rozstrzygnij([tr], konta, kategorie, []).nieznane.find((g) => g.kategoria !== null);

test('wiedza o sprzedawcach: nieznany sprzedawca dostaje PODPOWIEDŹ z powodem, ale nic nie jest zapisane ani zastosowane samo', () => {
  const tr = karta('CHOCHOLOWSKIE TERMY SP', 'CHOCHOLOW');
  const wynik = rozstrzygnij([tr], konta, wszystkie, []);
  assert.equal(wynik.nieznane[0]?.kategoria, 'sauna-i-wellness');
  assert.match(wynik.nieznane[0]?.powod ?? '', /termy/);
  assert.deepEqual(wynik.auto, []);
  assert.deepEqual(wynik.reguly, []);
  assert.equal(kategoria(tr, wszystkie, []), 'inne');
});

test('wiedza o sprzedawcach: kategorii spoza ustawień użytkownika nie podpowiada', () => {
  const bezWellness = wszystkie.filter((k) => k.id !== 'sauna-i-wellness');
  assert.equal(podpowiedz(karta('CHOCHOLOWSKIE TERMY SP', 'CHOCHOLOW'), bezWellness), undefined);
});

test('wiedza o sprzedawcach: reguła użytkownika (także „Inne”) wyłącza podpowiedź', () => {
  const tr = karta('HELIOS S.A. 02', 'RZESZOW');
  assert.ok(podpowiedz(tr));
  assert.equal(rozstrzygnij([tr], konta, wszystkie, [{ kontrahent: kluczSprzedawcy(tr), kategoria: 'inne' }]).nieznane.length, 0);
});

test('wiedza o sprzedawcach: przelew BLIK na telefon do osoby to „Przelewy do osób”', () => {
  assert.equal(podpowiedz(t('Dominik', 'Przelew BLIK na telefon', -135))?.kategoria, 'osoby');
});

test('wiedza o sprzedawcach: krótkie słowa pasują tylko jako cały wyraz (SPAR to nie SPA, KFC to nie KFCX)', () => {
  assert.equal(podpowiedz(karta('SPAR EXPRESS 1234', 'RZESZOW')), undefined);
  assert.equal(podpowiedz(karta('GOLDEN SPA', 'RZESZOW'))?.kategoria, 'sauna-i-wellness');
});

test('wiedza o sprzedawcach: niewiadome zostają bez podpowiedzi (do ręcznej decyzji)', () => {
  const wynik = rozstrzygnij([karta('ZUPEŁNIE NIEZNANY PUNKT 12', 'RZESZOW')], konta, wszystkie, []);
  assert.equal(wynik.nieznane.length, 1);
  assert.equal(wynik.nieznane[0]?.kategoria, null);
});

test('dodajReguly: wiele decyzji naraz, późniejsza dla tego samego sprzedawcy zastępuje wcześniejszą', async () => {
  const { dodajReguly } = await import('../pwa/src/lib/kategorie/dodajReguly.ts');
  const wynik = dodajReguly([{ kontrahent: 'stary', kategoria: 'dom' }], [{ klucz: 'Helios', kategoria: 'rozrywka' }, { klucz: 'dominik', kategoria: 'osoby' }, { klucz: 'helios', kategoria: 'zakupy' }]);
  assert.equal(wynik.length, 3);
  assert.equal(wynik.find((r) => r.kontrahent === 'helios')?.kategoria, 'zakupy');
  assert.ok(wynik.some((r) => r.kontrahent === 'stary'));
});
