import { expect, test } from '@playwright/test';
import { przesun } from './pomoc/dotyk';
import { otworz, wejdzNa } from './pomoc/start';

test.use({ hasTouch: true });

test.describe('Przesuwanie palcem między widokami', () => {
  test('przesunięcie w lewo na Starcie otwiera Transakcje, a w prawo wraca', async ({ page }) => {
    await otworz(page);
    await przesun(page, 330, 80);
    await expect(page.locator('h1')).toHaveText('Transakcje');
    await przesun(page, 80, 330);
    await expect(page.locator('h1')).toHaveText('Twój kapitał. Twój kierunek.');
  });

  test('przesunięcie na ostatnim ekranie (Plan) w lewo nic nie robi i nie wychodzi poza zakres', async ({ page }) => {
    await otworz(page);
    await wejdzNa(page, 'Plan');
    await przesun(page, 330, 80);
    await expect(page.locator('h1')).toHaveText('Plan budowania kapitału');
  });

  test('pionowe przewijanie i krótkie przesunięcie nie zmieniają widoku', async ({ page }) => {
    await otworz(page);
    await przesun(page, 200, 190);
    await expect(page.locator('h1')).toHaveText('Twój kapitał. Twój kierunek.');
  });

  test('przesuwanie suwaka w ustawieniach nie przełącza widoku w tle', async ({ page }) => {
    await otworz(page);
    await page.getByRole('button', { name: 'Ustawienia', exact: true }).click();
    const suwak = page.getByRole('slider', { name: 'Poświata tła' });
    const ramka = await suwak.boundingBox();
    if (ramka) await przesun(page, ramka.x + ramka.width * 0.8, ramka.x + ramka.width * 0.2, ramka.y + ramka.height / 2);
    await expect(page.getByRole('dialog', { name: 'Ustawienia' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('h1')).toHaveText('Twój kapitał. Twój kierunek.');
  });
});
