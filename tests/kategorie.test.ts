import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dodajRegule } from '../pwa/src/lib/kategorie/dodajRegule.ts';
import { KATEGORIE_DOMYSLNE } from '../pwa/src/lib/kategorie/domyslne.ts';
import { kategoria } from '../pwa/src/lib/kategorie/kategoria.ts';
import { normalizuj } from '../pwa/src/lib/kategorie/normalizuj.ts';
import { parsujKategorie } from '../pwa/src/lib/kategorie/parsujKategorie.ts';
import { parsujSlowa } from '../pwa/src/lib/kategorie/parsujSlowa.ts';
import { slugKategorii } from '../pwa/src/lib/kategorie/slugKategorii.ts';
import { zSzkicuKategorii } from '../pwa/src/lib/kategorie/zSzkicuKategorii.ts';
import type { DefinicjaKategorii } from '../pwa/src/lib/kategorie/typy.ts';

const K = KATEGORIE_DOMYSLNE;
const t = (kontrahent: string, opis = '') => ({ kontrahent, opis });

test('dopasowanie ignoruje wielkość liter i polskie znaki; słowo pasuje do początku wyrazu', () => {
  assert.equal(kategoria(t('ŻABKA Z1234'), K, []), 'jedzenie');
  assert.equal(kategoria(t('Restauracja Pod Lipą'), K, []), 'restauracje');
  assert.equal(kategoria(t('Sklep', 'zakupy w biedronka'), K, []), 'jedzenie');
  assert.equal(kategoria(t('Mediaplus'), K, []), 'inne'); // "plus" w środku wyrazu nie pasuje
});

test('kolejność kategorii to priorytet', () => {
  const a: DefinicjaKategorii[] = [{ id: 'a', nazwa: 'A', slowa: ['orlen'] }, { id: 'b', nazwa: 'B', slowa: ['orlen'] }, { id: 'inne', nazwa: 'Inne', slowa: [] }];
  assert.equal(kategoria(t('Orlen'), a, []), 'a');
  assert.equal(kategoria(t('Orlen'), [a[1] as DefinicjaKategorii, a[0] as DefinicjaKategorii, a[2] as DefinicjaKategorii], []), 'b');
});

test('reguła z poprawki ma pierwszeństwo, ale znika razem z usuniętą kategorią', () => {
  const reguly = dodajRegule([], 'Biedronka', 'zakupy');
  assert.equal(kategoria(t('BIEDRONKA 12'), K, reguly), 'jedzenie'); // inny zapis kontrahenta: brak reguły
  assert.equal(kategoria(t('Biedronka'), K, reguly), 'zakupy');
  assert.equal(kategoria(t('biedronka'), K, reguly), 'zakupy'); // normalizacja
  assert.equal(kategoria(t('Biedronka'), K.filter((k) => k.id !== 'zakupy'), reguly), 'jedzenie');
});

test('dodajRegule zastępuje starą regułę kontrahenta i ignoruje pustego', () => {
  const r = dodajRegule(dodajRegule([], 'Kiosk', 'jedzenie'), 'kiosk', 'zakupy');
  assert.equal(r.length, 1); assert.equal(r[0]?.kategoria, 'zakupy');
  assert.deepEqual(dodajRegule(r, '   ', 'dom'), r);
});

test('parsujKategorie: śmieci dają domyślne, "Inne" zawsze na końcu, duplikaty id pomijane', () => {
  assert.deepEqual(parsujKategorie('x'), K);
  assert.deepEqual(parsujKategorie([]), K);
  const l = parsujKategorie([{ id: 'inne', nazwa: 'Reszta', slowa: [] }, { id: 'a', nazwa: 'A', slowa: ['x', 5, ''] }, { id: 'a', nazwa: 'Dup', slowa: [] }, { nazwa: 'bez id' }]);
  assert.deepEqual(l.map((k) => k.id), ['a', 'inne']);
  assert.deepEqual(l[0]?.slowa, ['x']);
  assert.equal(l[1]?.nazwa, 'Reszta');
  assert.equal(parsujKategorie([{ id: 'a', nazwa: 'A', slowa: [] }]).at(-1)?.id, 'inne');
});

test('parsujSlowa: przecinki i nowe linie, bez pustych i duplikatów', () => {
  assert.deepEqual(parsujSlowa('lidl, Biedronka;\nżabka,, LIDL , '), ['lidl', 'Biedronka', 'żabka']);
  assert.deepEqual(parsujSlowa('x'.repeat(41)), []);
});

test('slug: bez ogonków, unikalny', () => {
  assert.equal(slugKategorii('Zdrowie i sport', []), 'zdrowie-i-sport');
  assert.equal(slugKategorii('Żółć!!', []), 'zolc');
  assert.equal(slugKategorii('Dom', ['dom', 'dom-2']), 'dom-3');
  assert.equal(slugKategorii('???', []), 'kategoria');
  assert.equal(normalizuj('Łódź'), 'lodz');
});

test('walidacja kategorii: nazwa, unikalność, limit, zachowanie id przy edycji', () => {
  assert.equal(zSzkicuKategorii('  ', '', K, null).ok, false);
  assert.equal(zSzkicuKategorii('zakupy spożywcze', '', K, null).ok, false); // duplikat (bez względu na wielkość liter)
  assert.equal(zSzkicuKategorii('x'.repeat(41), '', K, null).ok, false);
  const nowa = zSzkicuKategorii('Kot', 'karma, weterynarz', K, null);
  assert.ok(nowa.ok && nowa.kategoria.id === 'kot' && nowa.kategoria.slowa.length === 2);
  const zmiana = zSzkicuKategorii('Żywność', 'lidl', K, 'jedzenie');
  assert.ok(zmiana.ok && zmiana.kategoria.id === 'jedzenie' && zmiana.kategoria.nazwa === 'Żywność');
  assert.equal(zSzkicuKategorii('Zakupy spożywcze', '', K, 'jedzenie').ok, true); // własna nazwa nie jest duplikatem
});

test('kategoria pojedynczej pozycji ma priorytet przed regułą kontrahenta', () => {
 assert.equal(kategoria({kontrahent:'Lidl',opis:'',kategoriaId:'transport'}, KATEGORIE_DOMYSLNE, []),'transport');
 assert.equal(kategoria({kontrahent:'Lidl',opis:'',kategoriaId:'usunieta'}, KATEGORIE_DOMYSLNE, []),'jedzenie');
});
