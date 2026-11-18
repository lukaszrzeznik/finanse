import { expect, test } from '@playwright/test';
import { otworz } from './pomoc/start.ts';

test.describe('logowanie: wygląd (zdjęcie w tle, szklana karta)', () => {
  test('zdjęcie w tle jest dekoracją: niedostępne dla czytników i niedotykalne, a karta jest widoczna', async ({ page }) => {
    await otworz(page, { zalogowany: false });
    await expect(page.locator('.logowanie-tlo')).toHaveAttribute('aria-hidden', 'true');
    await expect(page.locator('.logowanie-foto')).toHaveAttribute('alt', '');
    await expect(page.getByRole('region', { name: 'finanse' })).toBeVisible();
  });

  test('zdjęcie wczytuje się płynnie (klasa „gotowe”), bez błędów w konsoli', async ({ page }) => {
    const bledy: string[] = [];
    page.on('pageerror', (e) => bledy.push(e.message));
    await otworz(page, { zalogowany: false });
    await expect(page.locator('.logowanie-foto.gotowe')).toHaveCount(1);
    expect(bledy).toEqual([]);
  });

  test('brak pliku zdjęcia: formularz działa na samym gradiencie, bez zepsutej ikony obrazka', async ({ page }) => {
    await otworz(page, { zalogowany: false });
    await page.route('**/tlo-logowania.jpg', (r) => r.fulfill({ status: 404 })); // późniejsza trasa wygrywa z mockiem backendu
    await page.reload();
    await expect(page.locator('.logowanie-foto')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Zaloguj' })).toBeVisible();
  });

  test('przycisk „Pokaż hasło” odsłania i ukrywa wpisane hasło', async ({ page }) => {
    await otworz(page, { zalogowany: false });
    const pole = page.getByPlaceholder('Hasło');
    await pole.fill('tajnehaslo');
    await expect(pole).toHaveAttribute('type', 'password');
    await page.getByRole('button', { name: 'Pokaż hasło' }).click();
    await expect(pole).toHaveAttribute('type', 'text');
    await expect(page.getByRole('button', { name: 'Ukryj hasło' })).toHaveAttribute('aria-pressed', 'true');
    await page.getByRole('button', { name: 'Ukryj hasło' }).click();
    await expect(pole).toHaveAttribute('type', 'password');
  });

  for (const szer of [320, 390, 1280]) {
    test(`karta logowania mieści się na ekranie ${szer} px bez przewijania w bok`, async ({ page }) => {
      await page.setViewportSize({ width: szer, height: 700 });
      await otworz(page, { zalogowany: false });
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
      const karta = await page.locator('.logowanie').boundingBox();
      expect(karta && karta.x >= 0 && karta.x + karta.width <= szer).toBe(true);
    });
  }
});
