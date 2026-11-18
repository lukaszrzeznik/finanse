import { expect, test, type Page } from '@playwright/test';
import { SMIECI, zbierzBledy } from './pomoc/bledy.ts';
import { konto, reczna, transakcja } from './pomoc/dane.ts';
import { otworz } from './pomoc/start.ts';

const tytuly = (page: Page) => page.locator('.kafelek-kokpitu .etykieta-kicker').allInnerTexts();
const edytuj = (page: Page) => page.getByRole('button', { name: 'Edytuj układ' }).click();
const gotowe = (page: Page) => page.getByRole('button', { name: 'Gotowe' }).click();

test.describe('Start: układ domyślny', () => {
  test('domyślnie widać pięć kafelków (puste płatności nie zaśmiecają ekranu), reszta jest ukryta', async ({ page }) => {
    await otworz(page);
    expect((await tytuly(page)).map((t) => t.toLowerCase())).toEqual(['wartość netto', 'konta', 'kategorie', 'cashflow', 'ostatnie operacje']);
  });

  test('Gotówka jest domyślnie widoczna jako konto obok kont bankowych', async ({ page }) => {
    await otworz(page);
    await expect(page.locator('.kafelek-rachunki')).toContainText('Gotówka');
  });

  test('ręczny wpis gotówkowy zmienia saldo Gotówki', async ({ page }) => {
    await otworz(page, { reczne: [reczna('2026-11-10', 250, 'Prezent'), reczna('2026-11-11', -50, 'Kawa')] });
    await expect(page.locator('.kafelek-rachunki')).toContainText(/200,00\s?zł/);
  });

  test('wybranie konta filtruje, a ponowne kliknięcie zdejmuje filtr', async ({ page }) => {
    await otworz(page, { konta: [konto(), konto({ uid: 'oszcz', nazwa: 'Oszczędności', saldo: 25100 })] });
    const oszcz = page.getByRole('button', { name: /Oszczędności/ });
    await oszcz.click();
    await expect(oszcz).toHaveAttribute('aria-pressed', 'true');
    await oszcz.click();
    await expect(oszcz).toHaveAttribute('aria-pressed', 'false');
  });

  test('nawigacja po miesiącach: wstecz i w przód, a bieżący miesiąc blokuje "następny"', async ({ page }) => {
    await otworz(page);
    const nastepny = page.getByRole('button', { name: 'Następny miesiąc' });
    await expect(nastepny).toBeDisabled();
    await page.getByRole('button', { name: 'Poprzedni miesiąc' }).click();
    await expect(page.locator('.pigulka').first()).toContainText(/październik 2026/i);
    await expect(nastepny).toBeEnabled();
    await nastepny.click();
    await expect(page.locator('.pigulka').first()).toContainText(/listopad 2026/i);
  });
});

test.describe('Start: tryb edycji układu', () => {
  test('ukrycie kafelka usuwa go ze Startu, pojawia się w ukrytych i da się go przywrócić', async ({ page }) => {
    await otworz(page);
    await edytuj(page);
    await page.getByRole('button', { name: 'Cashflow: ukryj' }).click();
    await expect(page.locator('.kafelek-cashflow')).toHaveCount(0);
    await page.getByRole('button', { name: '+ Cashflow' }).click();
    await expect(page.locator('.kafelek-cashflow')).toHaveCount(1);
    expect((await tytuly(page)).at(-1)?.toLowerCase()).toBe('cashflow'); // przywrócony ląduje na końcu
    await gotowe(page);
  });

  test('przesuwanie: pierwszy kafelek nie ma "wyżej", ostatni nie ma "niżej"', async ({ page }) => {
    await otworz(page);
    await edytuj(page);
    await expect(page.getByRole('button', { name: 'Wartość netto: wyżej' })).toBeDisabled();
    await expect(page.getByRole('button', { name: 'Ostatnie operacje: niżej' })).toBeDisabled();
    await page.getByRole('button', { name: 'Wartość netto: niżej' }).click();
    expect((await tytuly(page)).slice(0, 2).map((t) => t.toLowerCase())).toEqual(['konta', 'wartość netto']);
  });

  test('w trybie edycji kafelki są nieklikalne (nie otwierają szuflad przez przypadek)', async ({ page }) => {
    await otworz(page);
    await edytuj(page);
    await expect(page.locator('.ramka-edycji-tresc').first()).toHaveAttribute('inert', '');
  });

  test('ukryte kafelki: włączenie "Na dziś" i zmiana celu oszczędzania zmienia limit dzienny', async ({ page }) => {
    await otworz(page);
    await edytuj(page);
    await page.getByRole('button', { name: '+ Na dziś' }).click();
    await gotowe(page);
    const kafelek = page.locator('.kafelek-na-dzis');
    await expect(kafelek).toBeVisible();
    const przed = await kafelek.innerText();
    await kafelek.click();
    const suwak = page.getByRole('slider', { name: /Cel oszczędzania/ });
    await suwak.fill('0.5');
    await page.keyboard.press('Escape');
    await expect(kafelek).not.toHaveText(przed);
  });

  test('układ zapisuje się lokalnie i na koncie, i przeżywa przeładowanie', async ({ page }) => {
    const { przechwycone } = await otworz(page);
    await edytuj(page);
    await page.getByRole('button', { name: 'Cashflow: ukryj' }).click();
    await gotowe(page);
    await expect.poll(() => przechwycone.zapisyUstawien.length, { timeout: 5000 }).toBeGreaterThan(0);
    await page.reload();
    await expect(page.locator('.kafelek-kokpitu').first()).toBeVisible();
    await expect(page.locator('.kafelek-cashflow')).toHaveCount(0);
  });
});

test.describe('Start: ustawienia z serwera', () => {
  test('układ zapisany na koncie wygrywa i jest widoczny po zalogowaniu', async ({ page }) => {
    await otworz(page, { ustawienia: { revision: 7, payload: { wersja: 1, kokpit: { kolejnosc: ['transakcje', 'majatek'], ukryte: [], wlasne: [] } } } });
    expect((await tytuly(page))[0]?.toLowerCase()).toBe('ostatnie operacje');
  });

  for (const [nazwa, payload] of [['tekst', 'śmieci'], ['liczba', 42], ['tablica', []], ['kokpit nie jest obiektem', { kokpit: 'x', motyw: 7, akcent: 'czerwony' }], ['nieznane kafelki', { kokpit: { kolejnosc: ['nie-ma', 5, null], ukryte: ['też-nie'], wlasne: [{ id: 1 }] } }]] as const) {
    test(`uszkodzone ustawienia z serwera (${nazwa}) wracają do domyślnych bez wywrotki`, async ({ page }) => {
      const bledy = zbierzBledy(page);
      await otworz(page, { ustawienia: { revision: 1, payload } });
      await expect(page.locator('.kafelek-kokpitu').first()).toBeVisible();
      expect((await tytuly(page)).length).toBeGreaterThan(0);
      expect(bledy.bledy).toEqual([]);
    });
  }
});

test.describe('Start: własny kafelek', () => {
  const dodaj = async (page: Page, nazwa: string, obecna: string, docelowa: string) => {
    await edytuj(page);
    await page.getByRole('button', { name: '+ Własny kafelek' }).click();
    await page.getByText('+ Dodaj własny kafelek').click();
    await page.getByPlaceholder(/Poduszka 100k/).fill(nazwa);
    await page.getByLabel('Wartość obecna (PLN)').fill(obecna);
    await page.getByLabel('Wartość docelowa (PLN)').fill(docelowa);
    await page.getByRole('button', { name: '+ Dodaj ten kafelek' }).click();
    await page.getByRole('button', { name: 'Zapisz i zastosuj układ' }).click();
  };

  test('cel z postępem: kafelek pokazuje procent', async ({ page }) => {
    await otworz(page);
    await dodaj(page, 'Poduszka testowa', '10000', '50000');
    await expect(page.locator('.kafelek-kokpitu', { hasText: 'Poduszka testowa' })).toContainText('20%');
  });

  test('cel z zerową wartością docelową nie daje dzielenia przez zero', async ({ page }) => {
    await otworz(page);
    await dodaj(page, 'Cel zero', '100', '0');
    expect(await page.locator('body').innerText()).not.toMatch(SMIECI);
  });

  test('cel już przekroczony (obecna > docelowa) nie rozciąga paska poza kafelek', async ({ page }) => {
    await otworz(page);
    await dodaj(page, 'Przekroczony', '90000', '50000');
    const kafelek = page.locator('.kafelek-kokpitu', { hasText: 'Przekroczony' });
    const szer = await kafelek.evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(szer).toBeLessThanOrEqual(1);
  });

  test('pusta nazwa nie pozwala dodać kafelka', async ({ page }) => {
    await otworz(page);
    await edytuj(page);
    await page.getByRole('button', { name: '+ Własny kafelek' }).click();
    await page.getByText('+ Dodaj własny kafelek').click();
    await page.getByRole('button', { name: '+ Dodaj ten kafelek' }).click();
    await expect(page.getByPlaceholder(/Poduszka 100k/)).toHaveJSProperty('validity.valueMissing', true);
  });
});

test.describe('Start: kategorie i cashflow', () => {
  test('wykres kołowy ma opis dla czytników ekranu, a legenda sumuje się do ~100%', async ({ page }) => {
    await otworz(page);
    await expect(page.locator('svg.kolo-wykres')).toHaveAttribute('aria-label', /Wydatki/);
    const procenty = (await page.locator('.kategorie-legenda > li > button .kategoria-procent').allInnerTexts()).map((t) => parseInt(t, 10));
    const suma = procenty.reduce((a, b) => a + b, 0);
    expect(suma).toBeGreaterThanOrEqual(95);
    expect(suma).toBeLessThanOrEqual(105);
  });

  test('grupa w legendzie rozwija się i zwija, a podkategoria otwiera transakcje', async ({ page }) => {
    await otworz(page);
    const grupa = page.locator('.kategorie-legenda > li > button.kategoria-wiersz').first();
    await expect(grupa).toHaveAttribute('aria-expanded', 'false');
    await grupa.click();
    await expect(grupa).toHaveAttribute('aria-expanded', 'true');
    await page.locator('button.podkategoria').first().click();
    await expect(page.locator('h1')).toHaveText('Transakcje');
  });

  test('ponowne dotknięcie grupy zwija podkategorie', async ({ page }) => {
    await otworz(page);
    const grupa = page.locator('.kategorie-legenda > li > button.kategoria-wiersz').first();
    await grupa.click();
    await expect(page.locator('button.podkategoria').first()).toBeVisible();
    await grupa.click();
    // zwinięte podkategorie zostają w DOM (animacja), ale są ukryte i niedostępne dla fokusu
    await expect(page.locator('button.podkategoria').first()).toBeHidden();
    await expect(grupa).toHaveAttribute('aria-expanded', 'false');
  });

  test('cashflow bez wpływów nie pokazuje stopy oszczędzania i nie daje NaN', async ({ page }) => {
    await otworz(page, { transakcje: [transakcja('2026-11-10', -300, 'Biedronka')] });
    await expect(page.locator('.kafelek-cashflow')).toBeVisible();
    await expect(page.locator('.kafelek-cashflow')).not.toContainText('Oszczędzasz');
    expect(await page.locator('body').innerText()).not.toMatch(SMIECI);
  });

  test('cashflow z samymi wpływami pokazuje oszczędzanie 100%', async ({ page }) => {
    await otworz(page, { transakcje: [transakcja('2026-11-10', 5000, 'Klient')] });
    await expect(page.locator('.kafelek-cashflow')).toContainText('100%');
  });

  test('nadchodzące płatności: kafelek pojawia się tylko gdy są płatności, a w edycji da się nim zarządzać', async ({ page }) => {
    await otworz(page);
    await expect(page.locator('.kafelek-platnosci')).toHaveCount(0);
    await edytuj(page);
    await expect(page.locator('.kafelek-platnosci')).toBeVisible();
    await gotowe(page);
    await expect(page.locator('.kafelek-platnosci')).toHaveCount(0);
  });
});
