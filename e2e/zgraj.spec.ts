import { expect, test } from '@playwright/test';
import { otworz } from './pomoc/start.ts';

const przycisk = (page: import('@playwright/test').Page) => page.getByRole('button', { name: 'Zgraj' });
const wynik = (page: import('@playwright/test').Page) => page.locator('.zgraj-komunikat');
const wywolania = (zapytania: { sciezka: string }[]) => zapytania.filter((z) => z.sciezka === '/functions/v1/zgraj').length;

test.describe('Zgraj: ręczne pobranie danych z banku', () => {
  test('sukces: pokazuje liczbę nowych transakcji i odświeża dane', async ({ page }) => {
    const { przechwycone } = await otworz(page, { zgraj: { status: 200, cialo: { konta: 1, transakcje: 12, nowe: 3 } } });
    const przedOdswiezeniem = przechwycone.zapytania.filter((z) => z.sciezka === '/rest/v1/transakcje').length;
    await przycisk(page).click();
    await expect(wynik(page)).toHaveText('Zgrano: 3 nowe transakcje');
    expect(wywolania(przechwycone.zapytania)).toBe(1);
    await expect.poll(() => przechwycone.zapytania.filter((z) => z.sciezka === '/rest/v1/transakcje').length).toBeGreaterThan(przedOdswiezeniem);
  });

  test('brak nowych transakcji: krótki komunikat, że dane są aktualne', async ({ page }) => {
    await otworz(page, { zgraj: { status: 200, cialo: { konta: 1, transakcje: 4, nowe: 0 } } });
    await przycisk(page).click();
    await expect(wynik(page)).toHaveText('Dane aktualne, brak nowych transakcji');
  });

  test('odmowa (limit, za wcześnie): komunikat serwera po polsku, bez odświeżania danych', async ({ page }) => {
    const { przechwycone } = await otworz(page, { zgraj: { status: 429, cialo: { blad: 'Za wcześnie: poczekaj chwilę przed kolejnym zgraniem' } } });
    const przed = przechwycone.zapytania.filter((z) => z.sciezka === '/rest/v1/transakcje').length;
    await przycisk(page).click();
    await expect(wynik(page)).toHaveText('Za wcześnie: poczekaj chwilę przed kolejnym zgraniem');
    await expect(wynik(page)).toHaveClass(/blad/);
    expect(przechwycone.zapytania.filter((z) => z.sciezka === '/rest/v1/transakcje').length).toBe(przed);
  });

  test('funkcja niedostępna (503): ogólny komunikat o braku połączenia z bankiem', async ({ page }) => {
    await otworz(page);
    await przycisk(page).click();
    await expect(wynik(page)).toContainText('Nie udało się połączyć z bankiem');
  });

  test('podczas zgrywania przycisk jest zablokowany, a szybkie podwójne kliknięcie woła funkcję raz', async ({ page }) => {
    const { przechwycone } = await otworz(page, { zgraj: { status: 200, cialo: { konta: 1, transakcje: 1, nowe: 1 }, opoznienieMs: 600 } });
    await przycisk(page).click();
    await expect(page.getByRole('button', { name: 'Zgrywam…' })).toBeDisabled();
    await page.getByRole('button', { name: 'Zgrywam…' }).click({ force: true }).catch(() => undefined);
    await expect(wynik(page)).toHaveText('Zgrano: 1 nowa transakcja');
    expect(wywolania(przechwycone.zapytania)).toBe(1);
  });

  test('komunikat znika sam po kilku sekundach', async ({ page }) => {
    await otworz(page, { zgraj: { status: 200, cialo: { konta: 1, transakcje: 0, nowe: 0 } } });
    await przycisk(page).click();
    await expect(wynik(page)).toBeVisible();
    await expect(wynik(page)).toBeHidden({ timeout: 12000 });
  });
});
