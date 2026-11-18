import { expect, test, type Page } from '@playwright/test';
import { otworz } from './pomoc/start.ts';

const etykieta = (page: Page) => page.locator('nav[aria-label="Wybór miesiąca"] span').filter({ visible: true }).first();
const wstecz = (page: Page) => page.getByRole('button', { name: 'Poprzedni miesiąc' }).filter({ visible: true }).first();
const dalej = (page: Page) => page.getByRole('button', { name: 'Następny miesiąc' }).filter({ visible: true }).first();
const kafelek = (page: Page, nazwa: string) => page.locator('.kafelek-kokpitu', { hasText: nazwa }).filter({ visible: true }).first();

test.describe('Strzałki miesiąca na Starcie', () => {
  test('w bieżącym miesiącu „następny” jest zablokowany, a „poprzedni” działa i zmienia dane', async ({ page }) => {
    await otworz(page);
    await expect(etykieta(page)).toHaveText(/Listopad 2026/i);
    await expect(dalej(page)).toBeDisabled();
    await expect(kafelek(page, 'Cashflow')).toContainText('18 000,00');
    await wstecz(page).click();
    await expect(etykieta(page)).toHaveText(/Październik 2026/i);
    await expect(kafelek(page, 'Cashflow')).not.toContainText('18 000,00');
    await expect(dalej(page)).toBeEnabled();
    await dalej(page).click();
    await expect(etykieta(page)).toHaveText(/Listopad 2026/i);
  });

  test('cofanie kończy się na najstarszym miesiącu z danymi (lipiec), dalej strzałka jest zablokowana', async ({ page }) => {
    await otworz(page);
    for (let i = 0; i < 4; i++) await wstecz(page).click();
    await expect(etykieta(page)).toHaveText(/Lipiec 2026/i);
    await expect(wstecz(page)).toBeDisabled();
    await expect(dalej(page)).toBeEnabled();
  });

  test('bez żadnych transakcji nie da się cofnąć w pustkę', async ({ page }) => {
    await otworz(page, { transakcje: [], reczne: [] });
    await expect(wstecz(page)).toBeDisabled();
    await expect(dalej(page)).toBeDisabled();
  });

  test('ostatnie operacje na Starcie nie zostawiają pustych miejsc (cztery wiersze, bez rezerwowanych 200 px na dzień)', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 900 });
    await otworz(page);
    const wysokosc = await kafelek(page, 'Ostatnie operacje').evaluate((e) => e.getBoundingClientRect().height);
    expect(wysokosc).toBeLessThan(600);
  });

  test('karty kont mieszczą się w kafelku bez poziomego przesunięcia', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 900 });
    await otworz(page);
    const ramka = await kafelek(page, 'Konta').evaluate((e) => { const r = e.getBoundingClientRect(); const k = [...e.querySelectorAll('.konto')].map((c) => c.getBoundingClientRect()); return { l: r.left, p: r.right, k: k.map((x) => [x.left, x.right]) }; });
    for (const [l, p] of ramka.k) { expect(l).toBeGreaterThanOrEqual(ramka.l); expect(p).toBeLessThanOrEqual(ramka.p); }
  });
});
