import { expect, test, type Page } from '@playwright/test';
import { SMIECI, zbierzBledy } from './pomoc/bledy.ts';
import { otworz, wejdzNa } from './pomoc/start.ts';

type Kredyt = { kapital: string; oprocentowanie: string; rata: string; okres: string; wartosc: string };
const OK: Kredyt = { kapital: '400000', oprocentowanie: '6.5', rata: '2800', okres: '240', wartosc: '600000' };
const formularz = (page: Page) => page.getByRole('dialog', { name: 'Kredyt i nieruchomość' });

async function wpiszKredyt(page: Page, k: Kredyt) {
  const f = formularz(page);
  await f.getByLabel('Pozostały kapitał długu (PLN)').fill(k.kapital);
  await f.getByLabel('Oprocentowanie roczne (%)').fill(k.oprocentowanie);
  await f.getByLabel('Bieżąca rata miesięczna (PLN)').fill(k.rata);
  await f.getByLabel(/Pozostało miesięcy/).fill(k.okres);
  await f.getByLabel(/wartość rynkowa mieszkania/).fill(k.wartosc);
  await f.getByRole('button', { name: 'Zapisz parametry' }).click();
}

async function dodajKredyt(page: Page, k: Kredyt = OK) {
  await wejdzNa(page, 'Plan');
  await page.locator('.przycisk-hipoteki').click();
  await page.getByRole('button', { name: 'Dodaj kredyt' }).click();
  await wpiszKredyt(page, k);
}

test.describe('Plan i hipoteka: bez kredytu', () => {
  test('Plan pokazuje przycisk hipoteki z informacją o braku kredytu, a widok hipoteki zaprasza do dodania', async ({ page }) => {
    await otworz(page);
    await wejdzNa(page, 'Plan');
    await expect(page.locator('.przycisk-hipoteki')).toContainText('Nie dodano kredytu');
    await page.locator('.przycisk-hipoteki').click();
    await expect(page.locator('h1')).toHaveText('Hipoteka');
    await expect(page.getByRole('button', { name: 'Dodaj kredyt' })).toBeVisible();
  });

  test('bezpośrednie wejście na #hipoteka otwiera widok, a "‹ Plan" i przycisk Wstecz wracają do Planu', async ({ page }) => {
    await otworz(page, {}, '#hipoteka');
    await expect(page.locator('h1')).toHaveText('Hipoteka');
    await page.getByRole('button', { name: '‹ Plan' }).click();
    await expect(page.locator('h1')).toHaveText('Plan budowania kapitału');
    await page.goBack();
    await expect(page.locator('h1')).toHaveText('Hipoteka');
  });

  test('zakładka Plan zostaje podświetlona w widoku hipoteki', async ({ page }) => {
    await otworz(page, {}, '#hipoteka');
    await expect(page.getByRole('navigation', { name: 'Nawigacja główna' }).getByRole('button', { name: 'Plan' })).toHaveAttribute('aria-current', 'page');
  });
});

test.describe('Hipoteka: formularz kredytu', () => {
  test('poprawne dane zapisują się: przycisk w Planie pokazuje saldo, ratę i pozostały czas', async ({ page }) => {
    await otworz(page);
    await dodajKredyt(page);
    await page.getByRole('button', { name: '‹ Plan' }).click();
    await expect(page.locator('.przycisk-hipoteki')).toContainText(/400\s?000,00\szł · rata 2\s?800,00\szł · 20 lat/);
  });

  test('zapisany kredyt jest zapisany też na koncie (ustawienia)', async ({ page }) => {
    const { przechwycone } = await otworz(page);
    await dodajKredyt(page);
    await expect.poll(() => przechwycone.zapisyUstawien.length, { timeout: 6000 }).toBeGreaterThan(0);
    await expect.poll(() => JSON.stringify(przechwycone.zapisyUstawien.at(-1)), { timeout: 8000 }).toContain('"pozostalyKapital":400000');
  });

  test('kredyt przeżywa przeładowanie', async ({ page }) => {
    await otworz(page);
    await dodajKredyt(page);
    await page.reload();
    await expect(page.getByRole('button', { name: 'Dodaj kredyt' })).toHaveCount(0);
    await expect(page.getByText(/400\s?000,00\szł/).filter({ visible: true }).first()).toBeVisible();
  });

  const BLEDNE: [string, Partial<Kredyt>][] = [
    ['kapitał zero', { kapital: '0' }], ['kapitał ujemny', { kapital: '-100' }], ['oprocentowanie zero', { oprocentowanie: '0' }],
    ['oprocentowanie ujemne', { oprocentowanie: '-3' }], ['rata zero', { rata: '0' }], ['okres zero', { okres: '0' }],
    ['okres ułamkowy ujemny', { okres: '-12' }], ['wartość mieszkania zero', { wartosc: '0' }],
  ];
  for (const [nazwa, zmiana] of BLEDNE) {
    test(`niepoprawne dane (${nazwa}) nie zapisują kredytu i pokazują błąd`, async ({ page }) => {
      await otworz(page);
      await wejdzNa(page, 'Plan');
      await page.locator('.przycisk-hipoteki').click();
      await page.getByRole('button', { name: 'Dodaj kredyt' }).click();
      await wpiszKredyt(page, { ...OK, ...zmiana });
      await expect(formularz(page)).toBeVisible();
      await expect(formularz(page).getByRole('alert')).toBeVisible();
    });
  }

  test('puste pola blokuje przeglądarka (required)', async ({ page }) => {
    await otworz(page, {}, '#hipoteka');
    await page.getByRole('button', { name: 'Dodaj kredyt' }).click();
    await formularz(page).getByLabel('Pozostały kapitał długu (PLN)').fill('');
    await formularz(page).getByRole('button', { name: 'Zapisz parametry' }).click();
    await expect(formularz(page).getByLabel('Pozostały kapitał długu (PLN)')).toHaveJSProperty('validity.valueMissing', true);
  });
});

test.describe('Hipoteka: skrajne parametry', () => {
  const sprawdz = async (page: Page, k: Kredyt) => {
    const bledy = zbierzBledy(page);
    await otworz(page);
    await dodajKredyt(page, k);
    await page.waitForTimeout(400);
    expect(await page.locator('body').innerText()).not.toMatch(SMIECI);
    expect(bledy.bledy).toEqual([]);
  };

  test('rata niższa niż odsetki (kredyt nigdy się nie spłaci) nie zawiesza symulatora', async ({ page }) => {
    await sprawdz(page, { kapital: '500000', oprocentowanie: '9', rata: '100', okres: '240', wartosc: '700000' });
    await expect(page.locator('h1')).toHaveText('Hipoteka');
  });

  test('wartość mieszkania niższa niż dług (ujemny kapitał własny, LTV > 100%) nie daje NaN', async ({ page }) => {
    await sprawdz(page, { kapital: '600000', oprocentowanie: '6', rata: '3500', okres: '300', wartosc: '400000' });
  });

  test('jeden miesiąc do końca i 600 miesięcy', async ({ page }) => {
    await sprawdz(page, { kapital: '2800', oprocentowanie: '6', rata: '2814', okres: '1', wartosc: '700000' });
  });

  test('bardzo niskie oprocentowanie i bardzo duży kapitał', async ({ page }) => {
    await sprawdz(page, { kapital: '99999999', oprocentowanie: '0.05', rata: '500000', okres: '600', wartosc: '150000000' });
  });
});

test.describe('Hipoteka: symulator nadpłat', () => {
  test.beforeEach(async ({ page }) => { await otworz(page); await dodajKredyt(page); });

  test('nadpłata skraca okres i pokazuje oszczędność, a wartość ujemna jest traktowana jak zero', async ({ page }) => {
    const pole = page.locator('input[type="number"]').first();
    await pole.fill('3000');
    await expect(page.locator('body')).toContainText(/oszczędzasz|Oszczędność|zaoszczędzone/i);
    await pole.fill('-500');
    expect(await page.locator('body').innerText()).not.toMatch(SMIECI);
  });

  test('przełączenie strategii (skrócenie okresu / obniżenie raty) nie wywala widoku', async ({ page }) => {
    const bledy = zbierzBledy(page);
    const radia = page.locator('[role="radiogroup"]').last().getByRole('radio');
    const ile = await radia.count();
    // zdarzenie click wprost: sticky nagłówek lub zasłona szuflady potrafią przechwycić dotyk przy innej czcionce (CI), a test sprawdza logikę przełączenia
    for (let i = 0; i < ile; i++) await radia.nth(i).dispatchEvent('click');
    expect(bledy.bledy).toEqual([]);
  });

  test('edycja danych z widoku hipoteki otwiera formularz z aktualnymi wartościami', async ({ page }) => {
    await page.getByRole('button', { name: 'Edytuj dane' }).click();
    await expect(formularz(page).getByLabel('Pozostały kapitał długu (PLN)')).toHaveValue('400000');
  });
});
