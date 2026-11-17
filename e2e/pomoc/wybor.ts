import type { Page } from '@playwright/test';

const dosl = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Własny wybór aplikacji (modalne okno z przyciskami opcji): otwiera pole o danej etykiecie (nazwa przycisku to "Etykieta: wybrana opcja") i klika opcję. */
export async function wybierz(page: Page, etykieta: string, opcja: string | RegExp): Promise<void> {
  await page.getByRole('button', { name: new RegExp(`^${dosl(etykieta)}(:|$)`) }).click();
  await page.locator('dialog[open]').getByRole('button', { name: opcja }).first().click();
}
