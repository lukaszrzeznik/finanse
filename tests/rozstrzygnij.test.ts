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
