import { expect, test } from '@playwright/test';
import { zbierzBledy } from './pomoc/bledy.ts';
import { otworz } from './pomoc/start.ts';
import { KLUCZ_SESJI } from './pomoc/stale.ts';

const wpisz = async (page: import('@playwright/test').Page, email: string, haslo: string) => {
  await page.getByPlaceholder('E-mail').fill(email);
  await page.getByPlaceholder('Hasło').fill(haslo);
  await page.getByRole('button', { name: 'Zaloguj' }).click();
};

test.describe('logowanie', () => {
  test('niezalogowany widzi tylko formularz, bez żadnych danych', async ({ page }) => {
    const { przechwycone } = await otworz(page, { zalogowany: false });
    await expect(page.getByRole('heading', { name: 'finanse' })).toBeVisible();
    await expect(page.locator('.pasek')).toHaveCount(0);
    expect(przechwycone.zapytania.filter((z) => z.sciezka.startsWith('/rest/v1/konta'))).toHaveLength(0);
  });

  test('puste pola: przeglądarka blokuje wysłanie, żadne zapytanie nie idzie do backendu', async ({ page }) => {
    const { przechwycone } = await otworz(page, { zalogowany: false });
    await page.getByRole('button', { name: 'Zaloguj' }).click();
    await expect(page.getByPlaceholder('E-mail')).toHaveJSProperty('validity.valueMissing', true);
    expect(przechwycone.zapytania.filter((z) => z.sciezka.startsWith('/auth/'))).toHaveLength(0);
  });

  test('niepoprawny format e-maila nie przechodzi walidacji', async ({ page }) => {
    await otworz(page, { zalogowany: false });
    await wpisz(page, 'to-nie-email', 'haslo');
    await expect(page.getByPlaceholder('E-mail')).toHaveJSProperty('validity.typeMismatch', true);
  });

  const BLEDY: [string, 'bledne' | 'limit' | 'niepotwierdzony' | 'serwer' | 'siec', RegExp][] = [
    ['złe dane', 'bledne', /Nieprawidłowy e-mail lub hasło/],
    ['limit prób', 'limit', /Za dużo prób/],
    ['niepotwierdzony e-mail', 'niepotwierdzony', /nie jest jeszcze potwierdzony/],
    ['błąd serwera', 'serwer', /Nie udało się zalogować/],
    ['brak sieci', 'siec', /Nie udało się zalogować/],
  ];
  for (const [nazwa, wynik, komunikat] of BLEDY) {
    test(`błąd logowania (${nazwa}) pokazuje czytelny komunikat i pozwala spróbować ponownie`, async ({ page }) => {
      await otworz(page, { zalogowany: false, logowanie: wynik });
      await wpisz(page, 'jan@example.pl', 'zle-haslo');
      await expect(page.getByRole('alert')).toContainText(komunikat);
      await expect(page.getByRole('button', { name: 'Zaloguj' })).toBeEnabled();
      await expect(page.locator('.pasek')).toHaveCount(0);
    });
  }

  test('w trakcie logowania przycisk jest zablokowany (brak podwójnego wysłania)', async ({ page }) => {
    const { przechwycone } = await otworz(page, { zalogowany: false, logowanie: 'ok', opoznienieLogowaniaMs: 800 });
    await wpisz(page, 'jan@example.pl', 'haslo');
    await expect(page.getByRole('button', { name: 'Logowanie…' })).toBeDisabled();
    await expect(page.locator('.pasek')).toBeVisible();
    expect(przechwycone.zapytania.filter((z) => z.sciezka.startsWith('/auth/v1/token'))).toHaveLength(1);
  });

  test('udane logowanie wpuszcza do aplikacji i pobiera dane', async ({ page }) => {
    const bledy = zbierzBledy(page);
    await otworz(page, { zalogowany: false, logowanie: 'ok' });
    await wpisz(page, 'jan@example.pl', 'dobre-haslo');
    await expect(page.locator('.pasek')).toBeVisible();
    await expect(page.getByText('Wartość netto')).toBeVisible();
    expect(bledy.bledy).toEqual([]);
  });

  test('zapisana sesja: aplikacja od razu pokazuje dane, bez formularza', async ({ page }) => {
    await otworz(page);
    await expect(page.getByPlaceholder('E-mail')).toHaveCount(0);
    await expect(page.locator('.kafelek-kokpitu').first()).toBeVisible();
  });

  test('uszkodzona sesja w localStorage nie wywraca aplikacji: wraca formularz logowania', async ({ page }) => {
    const bledy = zbierzBledy(page);
    await page.addInitScript((klucz) => localStorage.setItem(klucz, '{to nie jest json'), KLUCZ_SESJI);
    await otworz(page, { zalogowany: false });
    await expect(page.getByRole('button', { name: 'Zaloguj' })).toBeVisible();
    expect(bledy.bledy).toEqual([]);
  });

  test('wylogowanie wymaga drugiego dotknięcia, a pierwsze samo wygasa', async ({ page }) => {
    await otworz(page);
    const wyloguj = page.getByRole('button', { name: 'Wyloguj' });
    await wyloguj.click();
    await expect(page.getByRole('button', { name: /Dotknij jeszcze raz/ })).toBeVisible();
    await expect(page.locator('.pasek')).toBeVisible(); // jeszcze zalogowany
    await expect(page.getByRole('button', { name: 'Wyloguj' })).toBeVisible({ timeout: 6000 }); // wygasło po ~4 s
    await page.getByRole('button', { name: 'Wyloguj' }).click();
    await page.getByRole('button', { name: /Dotknij jeszcze raz/ }).click();
    await expect(page.getByRole('button', { name: 'Zaloguj' })).toBeVisible();
  });
});
