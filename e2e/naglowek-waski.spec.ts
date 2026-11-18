import { expect, test } from '@playwright/test';
import { otworz } from './pomoc/start.ts';

/** Czcionka zastępcza z CI (Linux) jest szersza niż na laptopie; test ją wymusza, żeby nagłówek z czterema akcjami (Zgraj, ustawienia, motyw, wyloguj) był sprawdzany w najgorszym przypadku. */
for (const szer of [320, 360, 390]) {
  test(`nagłówek z czterema akcjami mieści się przy ${szer} px także przy szerokiej czcionce`, async ({ page }) => {
    await page.setViewportSize({ width: szer, height: 568 });
    await otworz(page);
    await page.addStyleTag({ content: '*{font-family:Verdana,"DejaVu Sans",sans-serif !important}' });
    await page.waitForTimeout(300);
    const m = await page.evaluate(() => ({
      przewijanie: document.documentElement.scrollWidth - window.innerWidth,
      prawaKrawedzAkcji: document.querySelector('.akcje-paska')?.getBoundingClientRect().right ?? 0,
    }));
    expect(m.przewijanie).toBeLessThanOrEqual(0);
    expect(m.prawaKrawedzAkcji).toBeLessThanOrEqual(szer);
    for (const nazwa of ['Zgraj', 'Ustawienia', 'Wyloguj']) await expect(page.getByRole('button', { name: new RegExp(`^${nazwa}`) }).first()).toBeVisible();
  });
}
