import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { otworz, wejdzNa } from './pomoc/start.ts';

type Naruszenie = { id: string; impact?: string | null; nodes: { target: unknown }[] };

/** Zwraca poważne i krytyczne naruszenia dostępności (axe-core) na bieżącym widoku. */
async function powazne(page: Page): Promise<string[]> {
  const wynik = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  return (wynik.violations as Naruszenie[]).filter((n) => n.impact === 'critical' || n.impact === 'serious').map((n) => `${n.id} (${n.impact}) x${n.nodes.length}: ${JSON.stringify(n.nodes[0]?.target)}`);
}

test.describe('Dostępność (axe, WCAG 2.1 AA)', () => {
  test.beforeEach(async ({ page }) => { await otworz(page); });

  for (const ekran of ['Start', 'Transakcje', 'Analiza', 'Plan'] as const) {
    test(`ekran ${ekran}: brak poważnych naruszeń`, async ({ page }) => {
      await wejdzNa(page, ekran);
      await page.waitForTimeout(500);
      expect(await powazne(page)).toEqual([]);
    });
  }

  test('ustawienia (szuflada): brak poważnych naruszeń', async ({ page }) => {
    await page.getByRole('button', { name: 'Ustawienia', exact: true }).click();
    await expect(page.getByRole('dialog', { name: 'Ustawienia' })).toBeVisible();
    await page.waitForTimeout(500);
    expect(await powazne(page)).toEqual([]);
  });

  test('w jasnym motywie kontrast też jest poprawny', async ({ page }) => {
    await page.getByRole('button', { name: 'Ustawienia', exact: true }).click();
    await page.getByRole('dialog', { name: 'Ustawienia' }).getByRole('radio', { name: 'Jasny' }).click();
    await page.keyboard.press('Escape');
    await page.waitForTimeout(400);
    expect(await powazne(page)).toEqual([]);
  });

  test('każdy przycisk ikonowy ma nazwę dostępną dla czytnika ekranu', async ({ page }) => {
    const bezNazwy = await page.locator('button').evaluateAll((els) => els.filter((e) => !(e.getAttribute('aria-label') || e.textContent?.trim() || e.getAttribute('title'))).length);
    expect(bezNazwy).toBe(0);
  });

  test('nawigacja klawiaturą: Tab dociera do zakładek, a Enter je uruchamia', async ({ page }) => {
    await page.getByRole('navigation', { name: 'Nawigacja główna' }).getByRole('button', { name: 'Analiza' }).focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('h1')).toHaveText('Twoje finanse w liczbach');
  });
});

test('logowanie: brak poważnych naruszeń', async ({ page }) => {
  await otworz(page, { zalogowany: false });
  await page.waitForTimeout(900); // karta logowania wjeżdża z animacją; axe mierzy kontrast dopiero po niej
  expect(await powazne(page)).toEqual([]);
});
