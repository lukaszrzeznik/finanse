import { expect, test, type Page } from '@playwright/test';
import { zbierzBledy } from './pomoc/bledy.ts';
import { dzien, migawka, type Rekord } from './pomoc/dane.ts';
import { otworz, wejdzNa } from './pomoc/start.ts';

const sekcja = (page: Page) => page.getByRole('region', { name: 'Środki na kontach w czasie' }).filter({ visible: true });
const zakres = (page: Page, nazwa: string) => sekcja(page).getByRole('radio', { name: nazwa });
const analiza = async (page: Page, migawki: Rekord[], nad: Parameters<typeof otworz>[1] = {}) => { await otworz(page, { migawki, ...nad }); await wejdzNa(page, 'Analiza'); };

/** Odczyty z VPS: 17.11 8 400 zł, 10.11 8 000 zł, 17.10 7 000 zł, 17.08 5 000 zł. */
const ODCZYTY = [migawka('2026-08-17', 5000), migawka(dzien(1, 17), 7000), migawka('2026-11-10', 8000), migawka('2026-11-17', 8400)];

test.describe('Historia sald (dane z serwisu na VPS)', () => {
  test('bez zapisanej historii sekcji nie ma (serwis jeszcze nic nie zapisał)', async ({ page }) => {
    await analiza(page, []);
    await expect(sekcja(page)).toHaveCount(0);
  });

  test('jeden zapisany dzień to jeszcze za mało na wykres', async ({ page }) => {
    await analiza(page, [migawka('2026-11-17', 8400)]);
    await expect(sekcja(page)).toHaveCount(0);
  });

  test('pokazuje bieżące saldo i zmianę w domyślnym zakresie 3M', async ({ page }) => {
    await analiza(page, ODCZYTY);
    await expect(sekcja(page)).toBeVisible();
    await expect(zakres(page, '3M')).toHaveAttribute('aria-checked', 'true');
    await expect(sekcja(page).getByRole('status')).toContainText(/Teraz 8\s400,00\szł; w tym zakresie \+1\s400,00\szł/);
    await expect(sekcja(page).getByRole('img', { name: 'Łączne saldo kont w czasie' })).toBeVisible();
  });

  test('zakres 1M liczy zmianę od 10.11, a Całość od pierwszego dnia', async ({ page }) => {
    await analiza(page, ODCZYTY);
    await zakres(page, '1M').click();
    await expect(sekcja(page).getByRole('status')).toContainText(/\+400,00\szł/);
    await zakres(page, 'Całość').click();
    await expect(sekcja(page).getByRole('status')).toContainText(/\+3\s400,00\szł/);
  });

  test('zakres bez dwóch zapisanych dni mówi o tym zamiast rysować pusty wykres', async ({ page }) => {
    await analiza(page, [migawka('2026-08-17', 5000), migawka('2026-08-18', 5100), migawka('2026-11-17', 8400)]);
    await zakres(page, '1M').click();
    await expect(sekcja(page)).toContainText('Za mało zapisanych dni w tym zakresie');
    await expect(sekcja(page).getByRole('img')).toHaveCount(0);
  });

  test('saldo spadające jest pokazane ze znakiem minus', async ({ page }) => {
    await analiza(page, [migawka('2026-11-01', 9000), migawka('2026-11-17', 8400)]);
    await expect(sekcja(page).getByRole('status')).toContainText(/-600,00\szł/);
  });

  test('szacunek odtworzony z transakcji jest oznaczony, a odczyt nie ma przypisu', async ({ page }) => {
    await analiza(page, [migawka('2026-11-10', 8000, 'odtworzone'), migawka('2026-11-17', 8400)]);
    await expect(sekcja(page)).toContainText('Linia przerywana to szacunek');
    await expect(sekcja(page).locator('.linia-sald.szacunek')).toHaveCount(1);
  });

  test('same odczyty nie mają przypisu o szacunku ani linii przerywanej', async ({ page }) => {
    await analiza(page, ODCZYTY);
    await expect(sekcja(page)).not.toContainText('szacunek');
    await expect(sekcja(page).locator('.linia-sald.szacunek')).toHaveCount(0);
  });

  test('tabela dla czytników ekranu zawiera każdy dzień z kwotą i źródłem', async ({ page }) => {
    await analiza(page, ODCZYTY);
    const wiersze = sekcja(page).locator('table tbody tr');
    await expect(wiersze).toHaveCount(3); // zakres 3M: 17.10, 10.11, 17.11 (17.08 jest starsze niż 90 dni)
    await expect(wiersze.last()).toContainText('odczyt');
  });

  test('dwa konta: sumuje ostatnie znane salda, a dzień bez wpisu dziedziczy poprzedni', async ({ page }) => {
    await analiza(page, [
      migawka('2026-11-10', 1000), migawka('2026-11-10', 500, 'odczyt', { konto_uid: 'k-drugie' }),
      migawka('2026-11-17', 1200),
    ]);
    await expect(sekcja(page).getByRole('status')).toContainText(/Teraz 1\s700,00\szł; w tym zakresie \+200,00\szł/);
  });

  test('wpisy w innej walucie nie są sumowane z złotówkami', async ({ page }) => {
    await analiza(page, [migawka('2026-11-10', 1000), migawka('2026-11-17', 1100), migawka('2026-11-17', 99999, 'odczyt', { waluta: 'EUR', konto_uid: 'k-eur' })]);
    await expect(sekcja(page).getByRole('status')).toContainText(/Teraz 1\s100,00\szł/);
  });

  test('uszkodzone wiersze (zły dzień, brak salda, nieznane źródło) są pomijane bez błędu', async ({ page }) => {
    const bledy = zbierzBledy(page);
    await analiza(page, [migawka('2026-11-10', 1000), migawka('2026-11-17', 1100), migawka('wczoraj', 5), migawka('2026-11-12', null as unknown as number), migawka('2026-11-13', 7, 'zgadnij' as 'odczyt'), null, 'x']);
    await expect(sekcja(page).getByRole('status')).toContainText(/Teraz 1\s100,00\szł/);
    expect(bledy.bledy).toEqual([]);
  });

  test('brak tabeli lub błąd serwera: reszta Analizy działa, bez sekcji historii', async ({ page }) => {
    const bledy = zbierzBledy(page);
    await analiza(page, ODCZYTY, { bladTabeli: { migawki_sald: 404 } });
    await expect(sekcja(page)).toHaveCount(0);
    await expect(page.locator('h1')).toHaveText('Twoje finanse w liczbach');
    await expect(page.locator('.zestawienie-wiersz')).toHaveCount(4);
    expect(bledy.bledy.filter((b) => !/404|Failed to load resource/.test(b))).toEqual([]);
  });
});
