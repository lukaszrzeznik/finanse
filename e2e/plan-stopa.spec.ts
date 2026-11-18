import { expect, test, type Page } from '@playwright/test';
import { dzien, transakcja } from './pomoc/dane.ts';
import { otworz, wejdzNa } from './pomoc/start.ts';

const karta = (page: Page) => page.getByRole('region', { name: 'Stopa oszczędzania' }).filter({ visible: true });
const plan = async (page: Page, nad: Parameters<typeof otworz>[1] = {}) => { await otworz(page, nad); await wejdzNa(page, 'Plan'); };

test.describe('Plan: stopa oszczędzania (zamiast wskaźnika retencji)', () => {
  test('pokazuje ile z każdego 1 000 zł wpływów zostaje, z tych samych liczb co Analiza', async ({ page }) => {
    await plan(page, { transakcje: [transakcja(dzien(0, 2), 10000, 'Klient'), transakcja(dzien(0, 10), -2500, 'Czynsz')] });
    await expect(karta(page).locator('.stopa-liczba')).toHaveText('75%');
    await expect(karta(page)).toContainText('Z każdego 1 000 zł wpływów zostaje Ci 750\u00A0zł');
    await wejdzNa(page, 'Analiza');
    await expect(page.locator('.zestawienie-wiersz', { hasText: 'Oszczędzanie' }).filter({ visible: true })).toContainText('75');
  });

  test('cel z ustawień i werdykt: osiągnięty albo ile punktów brakuje', async ({ page }) => {
    await plan(page, { transakcje: [transakcja(dzien(0, 2), 1000, 'Klient'), transakcja(dzien(0, 10), -900, 'Czynsz')] });
    await expect(karta(page)).toContainText(/Do celu brakuje \d+ pkt proc\./);
    await expect(karta(page)).toContainText(/Twój cel: min\. \d+%/);
    await wejdzNa(page, 'Plan');
  });

  test('deficyt: ujemna stopa, czerwona liczba i komunikat o brakującej kwocie', async ({ page }) => {
    await plan(page, { transakcje: [transakcja(dzien(0, 2), 1000, 'Klient'), transakcja(dzien(0, 10), -1500, 'Czynsz')] });
    await expect(karta(page).locator('.stopa-liczba')).toHaveText('-50%');
    await expect(karta(page).locator('.stopa-liczba')).toHaveClass(/minus/);
    await expect(karta(page)).toContainText('Wydajesz więcej, niż wpływa');
    await expect(karta(page)).toContainText('brakuje 500\u00A0zł');
  });

  test('brak wpływów w miesiącu: kreska zamiast liczby i wyjaśnienie, bez NaN', async ({ page }) => {
    await plan(page, { transakcje: [transakcja(dzien(0, 10), -300, 'Czynsz')] });
    await expect(karta(page).locator('.stopa-liczba')).toHaveText('—');
    await expect(karta(page)).toContainText('Brak wpływów');
    expect(await page.locator('body').innerText()).not.toMatch(/NaN|Infinity|undefined/);
  });

  test('bieżący miesiąc ma przypis „miesiąc trwa”, a po cofnięciu o miesiąc go nie ma', async ({ page }) => {
    await plan(page);
    await expect(karta(page)).toContainText('Miesiąc trwa');
    await page.getByRole('button', { name: 'Poprzedni miesiąc' }).filter({ visible: true }).click();
    await expect(karta(page)).not.toContainText('Miesiąc trwa');
  });

  test('wykres trendów podpisuje słupki stopą oszczędzania, a „retencji” nigdzie nie ma', async ({ page }) => {
    await plan(page);
    await expect(page.getByText('% oszczędzania')).toBeVisible();
    expect(await page.locator('body').innerText()).not.toMatch(/etencj/);
  });

  test('w ustawieniach nie ma już suwaka „Cel retencji kapitału”', async ({ page }) => {
    await otworz(page);
    await page.getByRole('button', { name: 'Ustawienia', exact: true }).click();
    await expect(page.getByRole('slider', { name: 'Cel retencji kapitału' })).toHaveCount(0);
    await expect(page.getByRole('slider', { name: /Cel oszczędzania/ })).toHaveCount(1);
  });
});
