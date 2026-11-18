import assert from 'node:assert/strict';
import { test } from 'node:test';
import { obliczStanGryKredytu } from '../pwa/src/lib/kredyt/obliczStanGryKredytu.ts';
import type { ParametryKredytu } from '../pwa/src/lib/kredyt/typy.ts';

const testKredyt: ParametryKredytu = {
  kwotaPoczatkowa: 650000,
  pozostalyKapital: 540000,
  oprocentowanieRoczne: 7.4,
  pozostaloMiesiecy: 264,
  rataMiesieczna: 4120,
  wartoscNieruchomosci: 850000,
  dzienRaty: 15,
};

test('obliczStanGryKredytu: liczy odebrane odsetki bankowi i kamienie milowe', () => {
  const gra = obliczStanGryKredytu(
    testKredyt,
    { miesiecznie: 4000, jednorazowo: 0, strategia: 'skrocenie_okresu' },
    new Date(2026, 10, 16),
  );

  assert.ok(gra.odebraneOdsetki > 300000, `Odebrane odsetki ${gra.odebraneOdsetki} powinny być > 300k zł`);
  assert.ok(gra.procentOdebranychOdsetek > 50, 'Powinno odebrać ponad 50% planowanych odsetek banku');
  assert.ok(gra.kamienieMilowe.length >= 5, 'Powinno mieć 5 kamieni milowych');

  // LTV przy 540k / 850k to 63.5% <= 80%, więc ltv-80 powinno być osiągnięte
  const ltv80 = gra.kamienieMilowe.find((k) => k.id === 'ltv-80');
  assert.equal(ltv80?.osiagniety, true);

  // Mieszkanie 50% (prog 425k długu) przy 540k jeszcze nieosiągnięte
  const ltv50 = gra.kamienieMilowe.find((k) => k.id === 'ltv-50');
  assert.equal(ltv50?.osiagniety, false);
  assert.equal(ltv50?.brakujacaKwota, 540000 - 425000);
});
