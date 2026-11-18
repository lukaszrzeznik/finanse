import { expect, test, type Page } from '@playwright/test';
import { SMIECI, zbierzBledy } from './pomoc/bledy.ts';
import { konto, transakcja, wieleTransakcji, zestawStandardowy } from './pomoc/dane.ts';
import { otworz, wejdzNa } from './pomoc/start.ts';
import { KONTO_UID } from './pomoc/stale.ts';

const tekstStrony = (page: Page) => page.locator('body').innerText();
const bezPrzewijaniaPoziomego = async (page: Page) =>
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);

test.describe('ładowanie i błędy backendu', () => {
  test('podczas ładowania widać szkielet, potem dane', async ({ page }) => {
    await otworz(page, { opoznienieMs: 1500 });
    await expect(page.locator('.szkielet[aria-busy="true"]')).toBeVisible();
    await expect(page.locator('.kafelek-kokpitu').first()).toBeVisible({ timeout: 10_000 });
    await expect(page.locator('.szkielet')).toHaveCount(0);
  });

  for (const tabela of ['konta', 'transakcje', 'pozycje_reczne', 'budzety_kategorii'] as const) {
    test(`błąd 500 tabeli ${tabela}: czytelny komunikat, bez wywrotki, a ponowienie działa`, async ({ page }) => {
      const bledy = zbierzBledy(page);
      const { scenariusz } = await otworz(page, { bladTabeli: { [tabela]: 500 } });
      await expect(page.getByRole('alert').filter({ hasText: 'Nie udało się pobrać danych' })).toBeVisible();
      await expect(page.locator('.kafelek-kokpitu')).toHaveCount(0);
      scenariusz.bladTabeli = {};
      await page.getByRole('button', { name: 'Spróbuj ponownie' }).click();
      await expect(page.locator('.kafelek-kokpitu').first()).toBeVisible();
      await expect(page.getByRole('alert').filter({ hasText: 'Nie udało się pobrać danych' })).toHaveCount(0);
      expect(bledy.bledy).toEqual([]);
    });
  }

  test('ponowienie przy dalej działającej awarii zostaje na komunikacie błędu (bez pętli i wywrotki)', async ({ page }) => {
    await otworz(page, { bladTabeli: { transakcje: 500 } });
    const blad = page.getByRole('alert').filter({ hasText: 'Nie udało się pobrać danych' });
    for (let i = 0; i < 3; i++) {
      await expect(blad).toBeVisible();
      await page.getByRole('button', { name: 'Spróbuj ponownie' }).click();
    }
    await expect(blad).toBeVisible();
  });
});

test('awaria 503 jest ponawiana przez bibliotekę, a po kilku próbach pokazuje komunikat błędu', async ({ page }) => {
  test.setTimeout(60_000);
  await otworz(page, { bladTabeli: { transakcje: 503 } });
  await expect(page.locator('.szkielet')).toBeVisible();
  await expect(page.getByRole('alert').filter({ hasText: 'Nie udało się pobrać danych' })).toBeVisible({ timeout: 30_000 });
});

test.describe('puste i uszkodzone dane', () => {
  test('konto bez żadnych danych (0 kont, 0 transakcji) nie wywraca żadnego ekranu', async ({ page }) => {
    const bledy = zbierzBledy(page);
    await otworz(page, { konta: [], transakcje: [], reczne: [] });
    for (const ekran of ['Start', 'Transakcje', 'Analiza', 'Plan'] as const) {
      await wejdzNa(page, ekran);
      await expect(page.locator('h1')).toBeVisible();
      expect(await tekstStrony(page)).not.toMatch(SMIECI);
    }
    expect(bledy.bledy).toEqual([]);
  });

  test('konto bez transakcji: pusta lista i brak wydatków zamiast błędów', async ({ page }) => {
    await otworz(page, { transakcje: [] });
    await expect(page.getByText('Brak wydatków w tym miesiącu')).toBeVisible();
    await wejdzNa(page, 'Transakcje');
    await expect(page.getByText('Brak pasujących transakcji')).toBeVisible();
  });

  test('uszkodzone wiersze z bazy są pomijane, poprawne zostają', async ({ page }) => {
    const bledy = zbierzBledy(page);
    const dobra = transakcja('2026-11-10', -77.7, 'Jedyna Dobra Transakcja');
    await otworz(page, { transakcje: [null, 42, 'tekst', {}, { id: null }, { id: 'x', konto_uid: KONTO_UID, data: '2026-11-10', kwota: 'abc' }, { id: 'y', konto_uid: KONTO_UID, data: null, kwota: 5 }, dobra] });
    await wejdzNa(page, 'Transakcje');
    await expect(page.getByRole('button', { name: /Jedyna Dobra Transakcja/ })).toBeVisible();
    expect(await tekstStrony(page)).not.toMatch(SMIECI);
    expect(bledy.bledy).toEqual([]);
  });

  test('transakcja przypisana do nieistniejącego konta nie psuje ekranów', async ({ page }) => {
    const bledy = zbierzBledy(page);
    await otworz(page, { transakcje: [...zestawStandardowy(), transakcja('2026-11-11', -500, 'Sierota', { konto_uid: 'nie-ma-takiego' })] });
    await wejdzNa(page, 'Analiza');
    await expect(page.locator('.zestawienie-wiersz').first()).toBeVisible();
    expect(await tekstStrony(page)).not.toMatch(SMIECI);
    expect(bledy.bledy).toEqual([]);
  });

  test('kontrahent i opis null oraz puste teksty nie dają napisów undefined/null', async ({ page }) => {
    await otworz(page, { transakcje: [transakcja('2026-11-10', -10, null, { opis: null }), transakcja('2026-11-11', -20, '', { opis: '' }), transakcja('2026-11-12', 30, null)] });
    await wejdzNa(page, 'Transakcje');
    expect(await tekstStrony(page)).not.toMatch(SMIECI);
  });

  test('powtórzone id transakcji nie powodują błędu kluczy Reacta', async ({ page }) => {
    const bledy = zbierzBledy(page);
    const a = transakcja('2026-11-10', -10, 'Sklep A', { id: 'to-samo-id' });
    const b = transakcja('2026-11-11', -20, 'Sklep B', { id: 'to-samo-id' });
    await otworz(page, { transakcje: [a, b] });
    await wejdzNa(page, 'Transakcje');
    await page.waitForTimeout(300);
    expect(bledy.bledy.filter((e) => /same key|unique "key"/i.test(e))).toEqual([]);
  });
});

test.describe('skrajne wartości i teksty', () => {
  test('kwoty: zero, grosze, ogromne i ujemne ogromne nie dają NaN ani Infinity', async ({ page }) => {
    const bledy = zbierzBledy(page);
    await otworz(page, { transakcje: [transakcja('2026-11-10', 0, 'Zero'), transakcja('2026-11-10', 0.004, 'Ułamek'), transakcja('2026-11-11', 1e12, 'Miliard'), transakcja('2026-11-11', -1e12, 'Długi'), transakcja('2026-11-12', -0.01, 'Grosz')] });
    for (const ekran of ['Start', 'Transakcje', 'Analiza', 'Plan'] as const) {
      await wejdzNa(page, ekran);
      expect(await tekstStrony(page), `ekran ${ekran}`).not.toMatch(SMIECI);
    }
    expect(bledy.bledy).toEqual([]);
  });

  test('bardzo długi kontrahent bez spacji nie rozciąga strony w poziomie', async ({ page }) => {
    await otworz(page, { transakcje: [transakcja('2026-11-10', -10, 'A'.repeat(400), { opis: 'B'.repeat(600) })] });
    await bezPrzewijaniaPoziomego(page);
    await wejdzNa(page, 'Transakcje');
    await bezPrzewijaniaPoziomego(page);
  });

  test('XSS: znaczniki HTML w kontrahencie i opisie są wyświetlane jako tekst i nic nie wykonują', async ({ page }) => {
    await page.addInitScript(() => Object.assign(window, { __xss: 0 }));
    const zly = ['<img src=x onerror="window.__xss=1">', '<script>window.__xss=2</script>', '"><svg onload="window.__xss=3">', 'javascript:window.__xss=4'];
    await otworz(page, { transakcje: zly.map((k, i) => transakcja(`2026-11-1${i}`, -10 - i, k, { opis: k })) });
    await wejdzNa(page, 'Transakcje');
    await expect(page.getByText('<img src=x onerror="window.__xss=1">').filter({ visible: true }).first()).toBeVisible();
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => (window as unknown as { __xss: number }).__xss)).toBe(0);
    expect(await page.locator('img[src="x"], svg[onload]').count()).toBe(0);
  });

  test('znaki Unicode, emoji i pismo od prawej do lewej są wyświetlane poprawnie', async ({ page }) => {
    const bledy = zbierzBledy(page);
    await otworz(page, { transakcje: [transakcja('2026-11-10', -30, 'Café Łódź ☕ 🍕 مطعم', { opis: 'żółć 日本語 🇵🇱' })] });
    await wejdzNa(page, 'Transakcje');
    await expect(page.getByText(/Café Łódź/).filter({ visible: true }).first()).toBeVisible();
    expect(bledy.bledy).toEqual([]);
  });

  test('transakcje z przyszłości i sprzed lat nie psują miesięcznych podsumowań', async ({ page }) => {
    const bledy = zbierzBledy(page);
    await otworz(page, { transakcje: [...zestawStandardowy(), transakcja('2027-05-01', -999, 'Z przyszłości'), transakcja('1999-01-01', -5, 'Z zamierzchłej przeszłości')] });
    await wejdzNa(page, 'Analiza');
    expect(await tekstStrony(page)).not.toMatch(SMIECI);
    expect(bledy.bledy).toEqual([]);
  });
});

test.describe('waluty i salda', () => {
  test('konto w EUR jest pokazane w EUR i nie jest dodawane do złotówek w wartości netto', async ({ page }) => {
    await otworz(page, { konta: [konto({ saldo: 1000 }), konto({ uid: 'eur', nazwa: 'Konto EUR', waluta: 'EUR', saldo: 5000 })] });
    const netto = page.locator('.kafelek-majatek');
    await expect(page.locator('.kafelek-rachunki')).toContainText(/5\s?000,00\s?€|EUR/);
    await expect(netto).not.toContainText(/6\s?000/); // 1000 PLN + 5000 EUR nie może dać 6000
  });

  test('ujemne saldo konta (debet) jest pokazane z minusem', async ({ page }) => {
    await otworz(page, { konta: [konto({ saldo: -1234.56 })] });
    await expect(page.locator('.kafelek-rachunki')).toContainText(/[−-]\s?1\s?234,56/);
  });

  test('wiele kont (30) nie rozsadza układu', async ({ page }) => {
    await otworz(page, { konta: Array.from({ length: 30 }, (_, i) => konto({ uid: `k${i}`, nazwa: `Konto numer ${i}`, saldo: i * 100 })) });
    await bezPrzewijaniaPoziomego(page);
    await expect(page.locator('.kafelek-rachunki')).toBeVisible();
  });
});

test.describe('wydajność', () => {
  test('500 transakcji (limit zapytania) ładuje się i pozostaje responsywne', async ({ page }) => {
    const bledy = zbierzBledy(page);
    const start = Date.now();
    await otworz(page, { transakcje: wieleTransakcji(500) });
    await expect(page.locator('.kafelek-kokpitu').first()).toBeVisible();
    expect(Date.now() - start).toBeLessThan(15_000);
    for (const ekran of ['Transakcje', 'Analiza', 'Plan', 'Start'] as const) await wejdzNa(page, ekran);
    expect(bledy.bledy).toEqual([]);
  });
});
