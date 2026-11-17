import { expect, type Page } from '@playwright/test';
import { zamockuj, type Przechwycone, type Scenariusz } from './mock.ts';

type Otwarta = { przechwycone: Przechwycone; scenariusz: Scenariusz };

/** Otwiera aplikację z zamockowanym backendem i czeka, aż pojawią się dane (albo ekran logowania). Scenariusz można zmieniać w trakcie testu. */
export async function otworz(page: Page, nad: Partial<Scenariusz> = {}, hash = ''): Promise<Otwarta> {
  const { przechwycone, scenariusz } = await zamockuj(page, nad);
  await page.goto(`/${hash}`);
  if (nad.zalogowany === false) await expect(page.getByRole('button', { name: 'Zaloguj' })).toBeVisible();
  else await expect(page.locator('.pasek')).toBeVisible();
  return { przechwycone, scenariusz };
}

/** Przechodzi na zakładkę dolnego paska. */
export async function wejdzNa(page: Page, nazwa: 'Start' | 'Transakcje' | 'Analiza' | 'Plan'): Promise<void> {
  await page.getByRole('navigation', { name: 'Nawigacja główna' }).getByRole('button', { name: nazwa }).click();
}
