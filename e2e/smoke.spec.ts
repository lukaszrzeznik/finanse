import { expect, test } from '@playwright/test';
import { otworz } from './pomoc/start.ts';

test('dym: aplikacja startuje na zamockowanym backendzie i nie wychodzi w sieć', async ({ page }) => {
  const { przechwycone } = await otworz(page);
  await expect(page.locator('.kafelek-kokpitu').first()).toBeVisible();
  expect(przechwycone.poza).toEqual([]);
  expect(przechwycone.zapytania.some((z) => z.sciezka === '/rest/v1/transakcje')).toBe(true);
});
