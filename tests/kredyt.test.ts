import assert from 'node:assert/strict';
import { test } from 'node:test';
import { obliczLtv } from '../pwa/src/lib/kredyt/obliczLtv.ts';
import { obliczRate } from '../pwa/src/lib/kredyt/obliczRate.ts';
import { symulujNadplate } from '../pwa/src/lib/kredyt/symulujNadplate.ts';
import type { ParametryKredytu } from '../pwa/src/lib/kredyt/typy.ts';

const testKredyt: ParametryKredytu = {
  kwotaPoczatkowa: 600000,
  pozostalyKapital: 500000,
  oprocentowanieRoczne: 7.5,
  pozostaloMiesiecy: 240, // 20 lat
  rataMiesieczna: 4028,
  wartoscNieruchomosci: 800000,
  dzienRaty: 15,
};

test('obliczRate liczy poprawną ratę annuitetową', () => {
  const rata = obliczRate(500000, 7.5, 240);
  assert.ok(rata >= 4020 && rata <= 4040, `Rata ${rata} powinna być w okolicy 4028 PLN`);
});

test('obliczLtv liczy wskaźnik LTV i kapitał własny w nieruchomości', () => {
  const { ltv, kapitalWlasny, udzialWlasnyProcent } = obliczLtv(500000, 800000);
  assert.equal(ltv, 63); // 500k / 800k = 62.5% -> 63%
  assert.equal(kapitalWlasny, 300000);
  assert.equal(udzialWlasnyProcent, 37);
});

test('symulujNadplate: nadpłata 3000 zł/msc drastycznie skraca czas kredytu i oszczędza odsetki', () => {
  const wynik = symulujNadplate(testKredyt, {
    miesiecznie: 3000,
    jednorazowo: 0,
    strategia: 'skrocenie_okresu',
  });

  assert.ok(wynik.nowyOkresMiesiecy < 110, `Okres ${wynik.nowyOkresMiesiecy} powinien spaść z 240 do poniżej 110 mies.`);
  assert.ok(wynik.zaoszczedzoneOdsetki > 250000, `Oszczędność ${wynik.zaoszczedzoneOdsetki} powinna być > 250k PLN`);
  assert.ok(wynik.zaoszczedzoneMiesiace > 130, 'Zaoszczędzone miesiące powinny być > 130');
  assert.ok(wynik.zaoszczedzonyCzasTekst.includes('lat'), 'Opis powinien zawierać lata');
});

test('symulujNadplate: pierwsza rata poprawnie rozbita na kapitał i odsetki', () => {
  const wynik = symulujNadplate(testKredyt, { miesiecznie: 0, jednorazowo: 0, strategia: 'skrocenie_okresu' });
  // Odsetki w 1. mies: 500 000 * 0.075 / 12 = 3125 PLN
  assert.equal(wynik.odsetkiPierwszejRaty, 3125);
  assert.equal(wynik.kapitalPierwszejRaty, testKredyt.rataMiesieczna - 3125);
});
