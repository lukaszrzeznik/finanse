import { expect, test, type Page } from '@playwright/test';
import { zbierzBledy } from './pomoc/bledy.ts';
import { transakcja } from './pomoc/dane.ts';
import { otworz, wejdzNa } from './pomoc/start.ts';

// Ustalony „teraz”: wtorek 17.11.2026, 12:00 w Warszawie (11:00 UTC). Cron: 06/13/20 UTC.
const pasek = (page: Page) => page.getByRole('region', { name: 'Stan synchronizacji z bankiem' }).filter({ visible: true });
const wiersz = (nad: Record<string, unknown>) => [{ ostatni_odczyt: '2026-11-17T06:05:00Z', ostatni_wynik: 'ok', zgoda_do: '2027-02-01T00:00:00Z', ...nad }];

test.describe('Stan synchronizacji z bankiem', () => {
  test('na Starcie: kiedy ostatnio zgrano i kiedy następne, bez ostrzeżenia', async ({ page }) => {
    await otworz(page);
    await expect(pasek(page)).toContainText('Zgrano dziś 07:05 · następne ok. dziś 14:00');
    await expect(pasek(page).locator('.synchronizacja-ostrzezenie')).toHaveCount(0);
    await expect(pasek(page)).toHaveClass(/poziom-ok/);
  });

  test('na pozostałych ekranach pasek milczy, gdy wszystko jest w porządku', async ({ page }) => {
    await otworz(page);
    await wejdzNa(page, 'Analiza');
    await expect(pasek(page)).toHaveCount(0);
  });

  test('dane nieaktualne (ponad 14 godzin): ostrzeżenie widać na każdym ekranie', async ({ page }) => {
    await otworz(page, { synchronizacja: wiersz({ ostatni_odczyt: '2026-11-16T10:00:00Z' }) });
    await expect(pasek(page)).toContainText('Dane mogą być nieaktualne');
    await wejdzNa(page, 'Analiza');
    await expect(pasek(page)).toContainText('Dane mogą być nieaktualne');
    await expect(pasek(page)).toHaveClass(/poziom-uwaga/);
  });

  test('ostatnia próba zgrania nie udała się: ostrzeżenie, ale dane z poprzedniego odczytu nadal widoczne', async ({ page }) => {
    await otworz(page, { synchronizacja: wiersz({ ostatni_wynik: 'blad' }) });
    await expect(pasek(page)).toContainText('nie udała się');
    await expect(pasek(page)).toContainText('Zgrano dziś 07:05');
  });

  test('zgoda bankowa wygasa za 5 dni: ostrzeżenie z liczbą dni', async ({ page }) => {
    await otworz(page, { synchronizacja: wiersz({ zgoda_do: '2026-11-22T11:00:00Z' }) });
    await expect(pasek(page)).toContainText('Zgoda bankowa wygasa za 5 dni');
    await wejdzNa(page, 'Plan');
    await expect(pasek(page)).toContainText('wygasa za 5 dni');
  });

  test('zgoda wygasła: poważny komunikat (alert) z prośbą o ponowne połączenie banku', async ({ page }) => {
    await otworz(page, { synchronizacja: wiersz({ zgoda_do: '2026-11-16T00:00:00Z' }) });
    await expect(page.getByRole('alert').filter({ hasText: 'Zgoda bankowa wygasła' })).toBeVisible();
    await expect(pasek(page)).toHaveClass(/poziom-blad/);
  });

  test('nigdy nie zgrano: czytelny komunikat zamiast pustego paska', async ({ page }) => {
    await otworz(page, { synchronizacja: wiersz({ ostatni_odczyt: null }) });
    await expect(pasek(page)).toContainText('Dane z banku nie były jeszcze zgrane');
  });

  test('funkcja bazy niedostępna (migracji jeszcze nie wgrano) albo brak dostępu: aplikacja działa, paska nie ma, bez błędów', async ({ page }) => {
    const bledy = zbierzBledy(page);
    await otworz(page, { synchronizacja: 404 });
    await expect(page.locator('.kafelek-cashflow')).toBeVisible();
    await expect(pasek(page)).toHaveCount(0);
    expect(bledy.bledy.filter((b) => !/404|Failed to load resource/.test(b))).toEqual([]);
    await otworz(page, { synchronizacja: [] });
    await expect(pasek(page)).toHaveCount(0);
  });

  test('po „Zgraj” stan jest pobierany ponownie (pasek pokazuje świeże dane)', async ({ page }) => {
    const { przechwycone } = await otworz(page, { zgraj: { status: 200, cialo: { konta: 1, transakcje: 3, nowe: 1 } } });
    const przed = przechwycone.zapytania.filter((z) => z.sciezka === '/rest/v1/rpc/stan_synchronizacji').length;
    await page.getByRole('button', { name: 'Zgraj' }).click();
    await expect.poll(() => przechwycone.zapytania.filter((z) => z.sciezka === '/rest/v1/rpc/stan_synchronizacji').length).toBeGreaterThan(przed);
  });

  test('pasek mieści się w wąskim ekranie (320 px) także przy długim ostrzeżeniu', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await otworz(page, { synchronizacja: wiersz({ zgoda_do: '2026-11-22T11:00:00Z', ostatni_odczyt: '2026-11-16T10:00:00Z' }) });
    await expect(pasek(page)).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });
});

test.describe('Kategorie: podpowiedź z kodu MCC z banku', () => {
  const MCC = [transakcja('2026-11-10', -33, '', { opis: 'ZUPEŁNIE NIEZNANY PUNKT  RZESZOW POL 2026-11-10', mcc: '5812' }), transakcja('2026-11-09', -12, 'Tajemniczy Sklep XYZ')];

  test('nieznany sprzedawca z kodem MCC dostaje podpowiedź z kodem w powodzie, bez kodu zostaje bez podpowiedzi', async ({ page }) => {
    await otworz(page, { transakcje: MCC });
    await wejdzNa(page, 'Transakcje');
    await page.getByRole('radio', { name: /Kategorie/ }).click();
    const panel = page.getByRole('region', { name: 'Do rozstrzygnięcia' }).filter({ visible: true });
    await expect(panel.locator('li', { hasText: 'Zupełnie Nieznany Punkt' })).toContainText('kod MCC 5812 z banku');
    await expect(panel.locator('li', { hasText: 'Zupełnie Nieznany Punkt' }).getByRole('button', { name: /^Przyjmij:/ })).toHaveCount(1);
    await expect(panel.locator('li', { hasText: 'Tajemniczy Sklep XYZ' }).getByRole('button', { name: /^Przyjmij:/ })).toHaveCount(0);
  });
});
