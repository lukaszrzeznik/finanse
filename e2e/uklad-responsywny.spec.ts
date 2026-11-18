import { expect, test } from '@playwright/test';
import { otworz, wejdzNa } from './pomoc/start.ts';
for (const szer of [320, 375, 430, 768, 1200]) {
  test(`konta i wybór kategorii mieszczą się bez przewijania w bok przy ${szer}px`, async ({ page }) => {
    await page.setViewportSize({ width: szer, height: 800 });
    await otworz(page);
    const wyjdz = async (sel: string) => page.evaluate((s) => [...document.querySelectorAll(s)].filter((e) => (e as HTMLElement).offsetParent).map((e) => e.scrollWidth - e.clientWidth), sel);
    expect((await wyjdz('.konta, .konto')).every((x) => x <= 0)).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    await wejdzNa(page, 'Transakcje');
    await expect(page.getByRole('searchbox', { name: 'Szukaj transakcji' })).toBeVisible();
    await page.locator('button.wiersz').filter({ visible: true }).first().click();
    await page.getByRole('button', { name: /^Kategoria transakcji/ }).click();
    await expect(page.getByRole('searchbox', { name: 'Szukaj: Kategoria transakcji' })).toBeFocused();
    expect((await wyjdz('.wybor-opcje')).every((x) => x <= 0)).toBe(true);
    const ob = await page.locator('dialog[open] .wybor-opcja').evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); return r.right <= window.innerWidth && r.left >= 0; }));
    expect(ob.every(Boolean)).toBe(true);
    await page.keyboard.type('fitness');
    await expect(page.locator('dialog[open] .wybor-opcja')).toHaveCount(1);
  });
}
