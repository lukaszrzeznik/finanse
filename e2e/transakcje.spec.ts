import { expect, test, type Page } from '@playwright/test';
import { SMIECI, zbierzBledy } from './pomoc/bledy.ts';
import { konto, transakcja, zestawStandardowy } from './pomoc/dane.ts';
import { otworz, wejdzNa } from './pomoc/start.ts';
import { wybierz } from './pomoc/wybor.ts';

const szukaj = (page: Page, tekst: string) => page.getByRole('searchbox', { name: 'Szukaj transakcji' }).fill(tekst);
const licznik = (page: Page) => page.getByText(/Liczba transakcji: \d+/);
const wiersze = (page: Page) => page.locator('.ekran').getByRole('button').filter({ hasText: /zł/ });

test.describe('Transakcje: lista i wyszukiwanie', () => {
  test.beforeEach(async ({ page }) => {
    await otworz(page, { transakcje: [...zestawStandardowy(), transakcja('2026-11-13', -45.5, 'Żółć Sp. z o.o.', { opis: 'Obiad służbowy' }), transakcja('2026-11-14', 300, 'Zwrot od Jana', { opis: 'zwrot' })] });
    await wejdzNa(page, 'Transakcje');
  });

  test('pokazuje transakcje wybranego miesiąca i ich liczbę', async ({ page }) => {
    await expect(licznik(page)).toBeVisible();
    await expect(page.getByText('Żółć Sp. z o.o.').filter({ visible: true }).first()).toBeVisible();
  });

  test('wyszukiwanie bez polskich znaków znajduje "Żółć", a pusty wynik daje komunikat i wyczyszczenie filtrów', async ({ page }) => {
    await szukaj(page, 'zolc');
    await expect(page.getByText('Żółć Sp. z o.o.').filter({ visible: true }).first()).toBeVisible();
    await szukaj(page, 'qwertyuiop-nie-ma');
    await expect(page.getByText('Brak pasujących transakcji')).toBeVisible();
    await page.getByRole('button', { name: 'Wyczyść filtry' }).first().click();
    await expect(page.getByText('Brak pasujących transakcji')).toHaveCount(0);
  });

  test('wyszukiwanie po kwocie z przecinkiem i po opisie', async ({ page }) => {
    await szukaj(page, '45,5');
    await expect(page.getByText('Żółć Sp. z o.o.').filter({ visible: true }).first()).toBeVisible();
    await szukaj(page, 'służbowy');
    await expect(page.getByText('Żółć Sp. z o.o.').filter({ visible: true }).first()).toBeVisible();
  });

  test('wielkość liter i znaki specjalne w wyszukiwaniu nie wywalają aplikacji (regex, nawiasy, ukośniki)', async ({ page }) => {
    const bledy = zbierzBledy(page);
    for (const t of ['ŻÓŁĆ', '(', '[', '.*', '\\', '%', '   ', '<script>']) await szukaj(page, t);
    expect(bledy.bledy).toEqual([]);
  });

  test('filtr rodzaju: Wpływy pokazują tylko dodatnie kwoty', async ({ page }) => {
    await wybierz(page, 'Rodzaj transakcji', 'Wpływy');
    await expect(page.getByText('Zwrot od Jana').filter({ visible: true }).first()).toBeVisible();
    await expect(page.getByText('Żółć Sp. z o.o.').filter({ visible: true })).toHaveCount(0);
  });

  test('przelewy własne (między kontami) trafiają do osobnego filtra i nie liczą się jako wydatki', async ({ page }) => {
    await otworz(page, { konta: [konto(), konto({ uid: 'oszcz', nazwa: 'Konto oszczędnościowe', saldo: 1000 })], transakcje: [transakcja('2026-11-10', -500, 'Konto oszczędnościowe', { opis: 'Przelew własny' }), transakcja('2026-11-11', -20, 'Biedronka')] });
    await wejdzNa(page, 'Transakcje');
    await wybierz(page, 'Rodzaj transakcji', 'Przelewy własne');
    await expect(page.getByText('Konto oszczędnościowe').filter({ visible: true }).first()).toBeVisible();
    await wejdzNa(page, 'Analiza');
    await expect(page.locator('.zestawienie-wiersz', { hasText: 'Wydatki' })).toContainText('20,00');
  });

  test('szczegóły transakcji otwierają się w szufladzie i zamyka je Escape', async ({ page }) => {
    await wiersze(page).first().click();
    const szuflada = page.getByRole('dialog', { name: 'Szczegóły transakcji' });
    await expect(szuflada).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(szuflada).toHaveCount(0);
  });

  test('szuflada jest modalna: tło jest nieaktywne (inert), a po zamknięciu wraca', async ({ page }) => {
    await wiersze(page).first().click();
    await expect(page.locator('main.ekran')).toHaveAttribute('inert', '');
    await page.keyboard.press('Escape');
    await expect(page.locator('main.ekran')).not.toHaveAttribute('inert', '');
  });

  test('nawigacja po miesiącach w historii: miesiąc bez transakcji między miesiącami z danymi pokazuje pusty stan', async ({ page }) => {
    await otworz(page, { transakcje: [transakcja('2026-11-10', -10, 'Biedronka'), transakcja('2026-08-10', -20, 'Lidl')] });
    await wejdzNa(page, 'Transakcje');
    await page.getByRole('button', { name: 'Poprzedni miesiąc' }).filter({ visible: true }).click();
    await expect(page.getByText('Brak pasujących transakcji')).toBeVisible();
    expect(await page.locator('body').innerText()).not.toMatch(SMIECI);
  });

  test('nie da się cofnąć przed najstarszy miesiąc z danymi', async ({ page }) => {
    for (let i = 0; i < 12; i++) {
      const wstecz = page.getByRole('button', { name: 'Poprzedni miesiąc' }).filter({ visible: true });
      if (await wstecz.isDisabled()) break;
      await wstecz.click();
    }
    await expect(page.getByRole('button', { name: 'Poprzedni miesiąc' }).filter({ visible: true })).toBeDisabled();
  });
});

test.describe('Transakcje: czytelne nazwy sprzedawców', () => {
  const KARTA = [
    transakcja('2026-11-16', -15, '', { opis: 'McDonalds 072 Rzeszow 1  Rzeszow POL 2026-11-16' }),
    transakcja('2026-11-16', -34, '', { opis: 'RUBIN CLUB          RZESZOW      POL 2026-11-16' }),
    transakcja('2026-11-15', -20.43, '', { opis: 'FIREFLIES.AI FIREFLIES.AI  USA 2026-11-15' }),
    transakcja('2026-11-15', -9, '', { opis: '' }),
  ];

  test('płatności kartą bez kontrahenta pokazują nazwę sklepu, miasto i awatar z literą (nie "Transakcja" i nie "?")', async ({ page }) => {
    await otworz(page, { transakcje: KARTA });
    const lista = page.locator('.kafelek-transakcje');
    await expect(lista.getByText('McDonalds', { exact: true })).toBeVisible();
    await expect(lista.getByText('Rubin Club', { exact: true })).toBeVisible();
    await expect(lista.locator('.awatar').filter({ hasText: '?' })).toHaveCount(0);
  });

  test('w pełnej liście i w szczegółach też jest nazwa sklepu', async ({ page }) => {
    await otworz(page, { transakcje: KARTA });
    await wejdzNa(page, 'Transakcje');
    const wiersz = page.getByRole('button', { name: /McDonalds/ }).filter({ visible: true }).first();
    await expect(wiersz).toContainText('Rzeszow');
    await wiersz.click();
    await expect(page.getByRole('dialog', { name: 'Szczegóły transakcji' })).toContainText('McDonalds');
  });

  test('transakcja bez żadnych danych dostaje neutralną nazwę "Transakcja"', async ({ page }) => {
    await otworz(page, { transakcje: [transakcja('2026-11-15', -9, '', { opis: '' })] });
    await expect(page.locator('.kafelek-transakcje')).toContainText('Transakcja');
  });
});

test.describe('Kategorie: rozstrzyganie sprzedawców', () => {
  test('nieznany sprzedawca czeka na decyzję, a wybór kategorii zapamiętuje regułę i znika z listy', async ({ page }) => {
    await otworz(page, { transakcje: [transakcja('2026-11-10', -80, 'Tajemniczy Sklep XYZ'), transakcja('2026-10-10', -60, 'Tajemniczy Sklep XYZ')] });
    await wejdzNa(page, 'Transakcje');
    await page.getByRole('radio', { name: /Kategorie/ }).click();
    await expect(page.getByText(/Do rozstrzygnięcia \(1\)/)).toBeVisible();
    await wybierz(page, 'Kategoria dla Tajemniczy Sklep XYZ', 'Zdrowie');
    await expect(page.getByText('Wszystko ma kategorię')).toBeVisible();
  });

  test('rozstrzygnięcie działa wstecz: wcześniejsze wydatki sprzedawcy dostają tę samą kategorię w Analizie', async ({ page }) => {
    await otworz(page, { transakcje: [transakcja('2026-10-10', -100, 'Tajemniczy Sklep XYZ'), transakcja('2026-11-10', -400, 'Tajemniczy Sklep XYZ'), transakcja('2026-10-02', 5000, 'Klient'), transakcja('2026-11-02', 5000, 'Klient')] });
    await wejdzNa(page, 'Transakcje');
    await page.getByRole('radio', { name: /Kategorie/ }).click();
    await wybierz(page, 'Kategoria dla Tajemniczy Sklep XYZ', 'Zdrowie');
    await wejdzNa(page, 'Analiza');
    await expect(page.locator('.ruchy-kategorii li').first()).toContainText('Zdrowie');
  });

  test('wszystkie sprzedawcy znani: komunikat "Wszystko ma kategorię"', async ({ page }) => {
    await otworz(page, { transakcje: [transakcja('2026-11-10', -40, 'Biedronka')] });
    await wejdzNa(page, 'Transakcje');
    await page.getByRole('radio', { name: /Kategorie/ }).click();
    await expect(page.getByText('Wszystko ma kategorię')).toBeVisible();
  });

  test('wielu nieznanych sprzedawców (200) nie zamraża listy', async ({ page }) => {
    const dane = Array.from({ length: 200 }, (_, i) => transakcja('2026-11-10', -10 - i, `Nieznany Sklep Numer ${i}`));
    await otworz(page, { transakcje: dane });
    await wejdzNa(page, 'Transakcje');
    await page.getByRole('radio', { name: /Kategorie/ }).click();
    await expect(page.getByText(/Do rozstrzygnięcia \(200\)/)).toBeVisible();
  });
});

test.describe('Wpis ręczny (gotówka)', () => {
  const otworzFormularz = async (page: Page, nad = {}) => {
    await otworz(page, nad);
    await wejdzNa(page, 'Transakcje');
    await page.getByRole('button', { name: '+ Wpis ręczny' }).click();
    await expect(page.getByRole('dialog', { name: 'Dodaj gotówkę' })).toBeVisible();
  };
  const zapisz = (page: Page) => page.getByRole('dialog').getByRole('button', { name: 'Zapisz', exact: true }).click();
  const kwota = (page: Page, v: string) => page.getByLabel('Kwota w złotych').fill(v);

  test('poprawny wydatek zapisuje się i pojawia na liście', async ({ page }) => {
    await otworzFormularz(page);
    await kwota(page, '12,50');
    await page.getByRole('dialog').getByRole('button', { name: 'Zakupy spożywcze', exact: true }).click();
    await zapisz(page);
    await expect(page.getByRole('dialog', { name: 'Dodaj gotówkę' })).toHaveCount(0);
  });

  for (const [nazwa, v] of [['puste', ''], ['zero', '0'], ['tekst', 'abc'], ['za dużo miejsc po przecinku', '1,234'], ['ujemne', '-5'], ['gigantyczne', '99999999999999']] as const) {
    test(`walidacja kwoty (${nazwa}) pokazuje błąd i nie zapisuje`, async ({ page }) => {
      await otworzFormularz(page);
      await kwota(page, v);
      await zapisz(page);
      await expect(page.getByRole('alert')).toBeVisible();
      await expect(page.getByRole('dialog', { name: 'Dodaj gotówkę' })).toBeVisible();
    });
  }

  test('błąd zapisu po stronie serwera pokazuje komunikat i zostawia formularz', async ({ page }) => {
    await otworzFormularz(page, { bladZapisu: 500 });
    await kwota(page, '10');
    await zapisz(page);
    await expect(page.getByRole('alert')).toContainText('Nie udało się zapisać');
    await expect(page.getByRole('dialog', { name: 'Dodaj gotówkę' })).toBeVisible();
  });

  test('podwójne kliknięcie Zapisz wysyła tylko jedno zapytanie', async ({ page }) => {
    await otworz(page, { opoznienieMs: 500 });
    await wejdzNa(page, 'Transakcje');
    await page.getByRole('button', { name: '+ Wpis ręczny' }).click();
    await kwota(page, '10');
    const zapisy: string[] = [];
    page.on('request', (r) => { if (r.method() === 'POST' && r.url().includes('pozycje_reczne')) zapisy.push(r.url()); });
    const przycisk = page.getByRole('dialog').getByRole('button', { name: /^Zapisz/ });
    await przycisk.dblclick();
    await page.waitForTimeout(1500);
    expect(zapisy.length).toBe(1);
  });
});

test.describe('Transakcje: ikona kategorii i suma dnia', () => {
  const DZIEN = [transakcja('2026-11-16', -15, 'Biedronka'), transakcja('2026-11-16', -35, 'Biedronka'), transakcja('2026-11-16', 100, 'Pracodawca')];

  test('wydatek ma ikonę kategorii, a wpływ literę; przy dniu jest suma', async ({ page }) => {
    await otworz(page, { transakcje: DZIEN });
    await wejdzNa(page, 'Transakcje');
    const wiersz = page.locator('.wiersz').filter({ visible: true });
    await expect(wiersz.filter({ hasText: 'Biedronka' }).first().locator('.awatar')).not.toHaveText('B');
    await expect(wiersz.filter({ hasText: 'Pracodawca' }).first().locator('.awatar')).toHaveText('P');
    await expect(page.locator('.dzien-suma').filter({ visible: true }).first()).toContainText(/\+?50,00\szł/);
  });

  test('ikona kategorii jest widoczna także na wąskim ekranie (340 px)', async ({ page }) => {
    await page.setViewportSize({ width: 340, height: 800 });
    await otworz(page, { transakcje: DZIEN });
    await wejdzNa(page, 'Transakcje');
    await expect(page.locator('.wiersz .awatar').filter({ visible: true }).first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });
});

test.describe('Kategorie: podpowiedzi z wiedzy o sprzedawcach', () => {
  const PODPOWIEDZI = [transakcja('2026-11-10', -45, '', { opis: 'HELIOS S.A. 02  Rzeszow POL 2026-11-10' }), transakcja('2026-11-09', -135, 'Dominik', { opis: 'Przelew BLIK na telefon' }), transakcja('2026-11-08', -33, 'Tajemniczy Sklep XYZ')];

  test('rozpoznany sprzedawca ma podpowiedź z powodem, a nieznany nadal czeka bez podpowiedzi', async ({ page }) => {
    await otworz(page, { transakcje: PODPOWIEDZI });
    await wejdzNa(page, 'Transakcje');
    await page.getByRole('radio', { name: /Kategorie/ }).click();
    const panel = page.getByRole('region', { name: 'Do rozstrzygnięcia' }).filter({ visible: true });
    await expect(panel.getByText(/rozpoznano „helios”/)).toBeVisible();
    await expect(panel.getByRole('button', { name: /Przyjmij: HELIOS S\.A\. jako/i })).toHaveCount(1);
    await expect(panel.locator('li', { hasText: 'Tajemniczy Sklep XYZ' }).getByRole('button', { name: /Przyjmij/ })).toHaveCount(0);
  });

  test('„Przyjmij wszystkie podpowiedzi” zapisuje wszystkie reguły naraz, zostaje tylko nieznany', async ({ page }) => {
    await otworz(page, { transakcje: PODPOWIEDZI });
    await wejdzNa(page, 'Transakcje');
    await page.getByRole('radio', { name: /Kategorie/ }).click();
    const panel = page.getByRole('region', { name: 'Do rozstrzygnięcia' }).filter({ visible: true });
    await panel.getByRole('button', { name: /Przyjmij wszystkie podpowiedzi \(\d+\)/ }).click();
    await expect(page.getByText(/Do rozstrzygnięcia \(1\)/)).toBeVisible();
    await expect(panel.getByText('Tajemniczy Sklep XYZ')).toBeVisible();
    await expect(panel.getByRole('button', { name: /Przyjmij wszystkie/ })).toHaveCount(0);
  });
});
