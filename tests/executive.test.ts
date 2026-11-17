import test from 'node:test';
import assert from 'node:assert/strict';
import { obliczPodatkiB2B } from '../pwa/src/lib/executive/obliczPodatkiB2B.ts';
import { obliczRunway } from '../pwa/src/lib/executive/obliczRunway.ts';
import { obliczArbitraz } from '../pwa/src/lib/executive/obliczArbitraz.ts';
import { DOMYSLNY_PROFIL_B2B } from '../pwa/src/lib/executive/stale.ts';

test('obliczPodatkiB2B: precyzyjnie liczy bufor skarbówki i realne czyste pieniądze', () => {
  // Faktura 30 000 zł netto, ryczałt 12%, VAT 23%, ZUS 2200 zł
  const wynik = obliczPodatkiB2B(30000, DOMYSLNY_PROFIL_B2B, new Date(2026, 10, 5));

  assert.equal(wynik.podatekDochodowy, 3600); // 12% z 30k
  assert.equal(wynik.kwotaVat, 6900); // 23% z 30k
  assert.equal(wynik.zus, 2200);
  assert.equal(wynik.calkowityBuforSkarbowki, 3600 + 6900 + 2200); // 12 700 zł
  assert.equal(wynik.prawdziweCzystePieniadze, 30000 - 3600 - 2200); // 24 200 zł
  assert.equal(wynik.dniDoPrzelewuPodatkowego, 15); // 20 - 5 listopada
});

test('obliczRunway: liczy miesiące spokoju i brakujący kapitał do wyższego poziomu', () => {
  // 35 000 zł na kontach, koszty życia 4500 zł, rata kredytu 4120 zł => burn rate 8620 zł
  const wynik = obliczRunway(35000, 4500, 4120);

  assert.equal(wynik.miesiecznyBurnRate, 8620);
  // 35000 / 8620 ~= 4.1 msc
  assert.equal(wynik.miesiaceWolnosci, 4.1);
  assert.equal(wynik.poziomTekst, 'Tarcza Ochronna');
  assert.equal(wynik.kolejnyCelMiesiace, 6);
  // do 6 miesięcy (51 720 zł) brakuje: 51720 - 35000 = 16 720 zł
  assert.equal(wynik.brakDoKolejnegoPoziomu, 16720);
});

test('obliczArbitraz: wylicza przewagę nadpłaty nad giełdą z uwzględnieniem podatku Belki', () => {
  const wynik = obliczArbitraz(7.4, 8.5);

  assert.equal(wynik.oprocentowanieKredytu, 7.4);
  // 7.4 / (1 - 0.19) ~= 9.1%
  assert.equal(wynik.ekwiwalentGieldowyBrutto, 9.1);
  // 8.5 * (1 - 0.19) ~= 6.9%
  assert.equal(wynik.realnaStopaETFPoBelce, 6.9);
  assert.equal(wynik.rekomendacja, 'nadplacaj_kredyt');
  assert.equal(wynik.przewagaNadplatyProcent, 0.5);
});
