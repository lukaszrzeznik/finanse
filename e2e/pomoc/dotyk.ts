import type { Page } from '@playwright/test';

/** Przesunięcie palcem przez prawdziwe zdarzenia dotyku Chrome (CDP): aplikacja słucha touchstart/touchend. */
export async function przesun(page: Page, odX: number, doX: number, y = 400, czasMs = 140): Promise<void> {
  const cdp = await page.context().newCDPSession(page);
  const punkt = (x: number) => [{ x, y }];
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: punkt(odX) });
  const kroki = 6;
  for (let i = 1; i <= kroki; i++) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: punkt(odX + ((doX - odX) * i) / kroki) });
    await page.waitForTimeout(czasMs / kroki);
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await cdp.detach();
}
