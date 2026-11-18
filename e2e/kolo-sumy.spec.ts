import { expect, test } from '@playwright/test';
import { dzien, transakcja } from './pomoc/dane.ts';
import { otworz } from './pomoc/start.ts';

/** Napis sumy w środku koła kategorii musi mieścić się w dziurze koła (promień wewnętrzny 40 z viewBox 120, czyli szerokość najwyżej 80). */
for (const kwota of [49, 1234, 14966.16, 149661.6, 1234567.89]) {
  test(`suma ${kwota} zł mieści się w środku koła kategorii`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await otworz(page, { transakcje: [transakcja(dzien(0, 10), -kwota, 'Czynsz'), transakcja(dzien(0, 11), 20000000, 'Klient')] });
    const szerokosc = await page.locator('.kolo-suma').filter({ visible: true }).first().evaluate((e) => (e as SVGTextElement).getBBox().width);
    expect(szerokosc).toBeLessThanOrEqual(76);
  });
}
