import type { Page } from '@playwright/test';

/** Zbiera błędy strony (nieprzechwycone wyjątki i console.error) do asercji "aplikacja nic nie wywaliła". */
export function zbierzBledy(page: Page): { bledy: string[] } {
  const stan = { bledy: [] as string[] };
  page.on('pageerror', (e) => stan.bledy.push(`pageerror: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() !== 'error') return;
    const tekst = m.text();
    // Błędy sieciowe z mocków (celowe 4xx/5xx) nie są błędami aplikacji.
    if (/Failed to load resource|net::ERR|status of (4|5)\d\d/.test(tekst)) return;
    stan.bledy.push(`console.error: ${tekst}`);
  });
  return stan;
}

/** Tekst strony nie może zawierać śladów błędów formatowania. */
export const SMIECI = /\b(NaN|Infinity|undefined|null|\[object Object\])\b/;
