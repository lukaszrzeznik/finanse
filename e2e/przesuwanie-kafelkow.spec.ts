import { expect, test, type Page } from '@playwright/test';
import { otworz } from './pomoc/start.ts';

const edytuj = (page: Page) => page.getByRole('button', { name: 'Edytuj układ' }).click();
const nazwy = (page: Page) => page.locator('.ramka-edycji-nazwa').evaluateAll((els) => els.map((e) => (e.textContent ?? '').toLowerCase()));

test.describe('Start: przesuwanie kafelków w trybie edycji', () => {
  test('kafelek płynnie jedzie na nowe miejsce (transformacja w trakcie), a na końcu jest tam, gdzie ma być', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 900 });
    await otworz(page);
    await edytuj(page);
    const przed = await nazwy(page);
    const kafelek = page.locator('.ramka-edycji', { hasText: przed[0] ?? '' }).first();
    const y0 = await kafelek.evaluate((e) => e.getBoundingClientRect().top);
    await page.getByRole('button', { name: /: niżej$/ }).first().click();
    // zaraz po kliknięciu kafelek jest jeszcze w drodze (transformacja różna od braku), a nie od razu na miejscu
    const wTrakcie = await kafelek.evaluate((e) => getComputedStyle(e).transform);
    expect(wTrakcie).not.toBe('none');
    await expect.poll(async () => kafelek.evaluate((e) => getComputedStyle(e).transform)).toBe('none');
    const po = await nazwy(page);
    expect(po[1]).toBe(przed[0]);
    expect(await kafelek.evaluate((e) => e.getBoundingClientRect().top)).toBeGreaterThan(y0);
  });

  test('fokus zostaje na przycisku, więc można klikać „niżej” wielokrotnie bez łapania kafelka', async ({ page }) => {
    await otworz(page);
    await edytuj(page);
    const przed = await nazwy(page);
    const przycisk = page.getByRole('button', { name: `${przed[0]}: niżej`, exact: false }).first();
    await przycisk.click();
    await expect(przycisk).toBeFocused();
    await przycisk.click();
    expect((await nazwy(page))[2]).toBe(przed[0]);
  });

  test('przesunięty kafelek jest krótko podświetlony, a potem znacznik znika', async ({ page }) => {
    await otworz(page);
    await edytuj(page);
    await page.getByRole('button', { name: /: niżej$/ }).first().click();
    await expect(page.locator('.ramka-edycji.przesunieta')).toHaveCount(1);
    await expect(page.locator('.ramka-edycji.przesunieta')).toHaveCount(0, { timeout: 4000 });
  });

  test('przy ograniczonym ruchu kafelek przeskakuje bez animacji, ale kolejność jest poprawna', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await otworz(page);
    await edytuj(page);
    const przed = await nazwy(page);
    await page.getByRole('button', { name: /: niżej$/ }).first().click();
    const kafelek = page.locator('.ramka-edycji', { hasText: przed[0] ?? '' }).first();
    expect(await kafelek.evaluate((e) => getComputedStyle(e).transform)).toBe('none');
    expect((await nazwy(page))[1]).toBe(przed[0]);
  });

  test('kolejność po przesunięciu przeżywa wyjście z trybu edycji i przeładowanie', async ({ page }) => {
    await otworz(page);
    await edytuj(page);
    const przed = await nazwy(page);
    await page.getByRole('button', { name: /: niżej$/ }).first().click();
    await page.getByRole('button', { name: 'Gotowe' }).click();
    await page.reload();
    await edytuj(page);
    expect((await nazwy(page))[1]).toBe(przed[0]);
  });
});
