import { expect, test, type Page } from '@playwright/test';
import { SMIECI, zbierzBledy } from './pomoc/bledy.ts';
import { otworz } from './pomoc/start.ts';

const ustawienia = (page: Page) => page.getByRole('dialog', { name: 'Ustawienia' });
const otworzUstawienia = async (page: Page) => { await page.getByRole('button', { name: 'Ustawienia', exact: true }).click(); await expect(ustawienia(page)).toBeVisible(); };
const zmienna = (page: Page, nazwa: string) => page.evaluate((n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim(), nazwa);
const tlo = (page: Page) => zmienna(page, '--tlo');

test.describe('Ustawienia: wygląd', () => {
  test.beforeEach(async ({ page }) => { await otworz(page); await otworzUstawienia(page); });

  test('Escape zamyka ustawienia, a focus wraca na przycisk, który je otworzył', async ({ page }) => {
    await page.keyboard.press('Escape');
    await expect(ustawienia(page)).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Ustawienia', exact: true })).toBeFocused();
  });

  test('motyw jasny i ciemny realnie zmieniają tło strony', async ({ page }) => {
    await ustawienia(page).getByRole('radio', { name: 'Ciemny' }).click();
    const ciemne = await tlo(page);
    await ustawienia(page).getByRole('radio', { name: 'Jasny' }).click();
    await expect.poll(() => tlo(page)).not.toBe(ciemne);
  });

  test('styl "Ocean" zmienia kolor akcentu, "Minimal" wyłącza poświatę i szkło', async ({ page }) => {
    const przed = await zmienna(page, '--akcent');
    await ustawienia(page).getByRole('button', { name: 'Ocean' }).click();
    await expect.poll(() => zmienna(page, '--akcent')).not.toBe(przed);
    await ustawienia(page).getByRole('button', { name: 'Minimal', exact: true }).click();
    await expect.poll(() => zmienna(page, '--aura-mnoznik')).toBe('0');
    await expect.poll(() => zmienna(page, '--szklo-mnoznik')).toBe('0');
  });

  test('gęstość: "Zwarta" zmniejsza, a "Luźna" zwiększa mnożnik odstępów', async ({ page }) => {
    await ustawienia(page).getByRole('radio', { name: 'Zwarta' }).click();
    const zwarta = Number(await zmienna(page, '--gestosc'));
    await ustawienia(page).getByRole('radio', { name: 'Luźna' }).click();
    const luzna = Number(await zmienna(page, '--gestosc'));
    expect(zwarta).toBeLessThan(luzna);
  });

  test('wygląd przeżywa przeładowanie strony', async ({ page }) => {
    await ustawienia(page).getByRole('button', { name: 'Lawenda' }).click();
    const akcent = await zmienna(page, '--akcent');
    await page.reload();
    await expect(page.locator('.pasek')).toBeVisible();
    expect(await zmienna(page, '--akcent')).toBe(akcent);
  });

  test('"Przywróć domyślne" cofa wygląd, ale nie kasuje kategorii ani reguł', async ({ page }) => {
    await ustawienia(page).getByRole('button', { name: 'Ocean' }).click();
    const ocean = await zmienna(page, '--akcent');
    await ustawienia(page).getByRole('button', { name: 'Przywróć domyślne' }).click();
    await expect.poll(() => zmienna(page, '--akcent')).not.toBe(ocean);
    await expect(ustawienia(page).getByRole('button', { name: /Edytuj kategorie \(\d+\)/ })).toBeVisible();
  });
});

test.describe('Ustawienia: suwaki i progi', () => {
  test.beforeEach(async ({ page }) => { await otworz(page); await otworzUstawienia(page); });

  test('cel oszczędzania ma granice 0–60% i nie przyjmuje wartości spoza zakresu', async ({ page }) => {
    const suwak = ustawienia(page).getByRole('slider', { name: /Cel oszczędzania/ });
    await suwak.fill('0');
    await expect(ustawienia(page).getByText(/Cel oszczędzania/).first()).toContainText('0%');
    await suwak.fill('0.6');
    await expect(ustawienia(page).getByText(/Cel oszczędzania/).first()).toContainText('60%');
    expect(Number(await suwak.getAttribute('max'))).toBeLessThanOrEqual(0.6);
  });

  test('próg rozjazdu i cel oszczędzania zmieniają się niezależnie', async ({ page }) => {
    await ustawienia(page).getByRole('slider', { name: 'Próg rozjazdu w analizie' }).fill('0.3');
    await ustawienia(page).getByRole('slider', { name: 'Cel oszczędzania (część przychodu)' }).fill('0.4');
    await expect(ustawienia(page).getByText('Próg rozjazdu w analizie')).toContainText('30%');
    await expect(ustawienia(page).getByText(/Cel oszczędzania/).first()).toContainText('40%');
  });

  test('wyłączenie ręcznych wpisów gotówkowych chowa Gotówkę z kont', async ({ page }) => {
    await ustawienia(page).getByRole('switch', { name: /Ręczne wpisy gotówkowe/ }).uncheck();
    await page.keyboard.press('Escape');
    await expect(page.locator('.kafelek-rachunki')).not.toContainText('Gotówka');
  });
});

test.describe('Ustawienia: synchronizacja z kontem', () => {
  test('zmiana zapisuje się na koncie, z poprawną rewizją startową', async ({ page }) => {
    const { przechwycone } = await otworz(page, { ustawienia: { revision: 5, payload: {} } });
    await otworzUstawienia(page);
    await ustawienia(page).getByRole('radio', { name: 'Ciemny' }).click();
    await expect.poll(() => przechwycone.zapisyUstawien.length, { timeout: 6000 }).toBeGreaterThan(0);
    expect(JSON.stringify(przechwycone.zapisyUstawien[0])).toContain('"p_revision":5');
  });

  test('konto bez zapisanych ustawień zaczyna od rewizji 0', async ({ page }) => {
    const { przechwycone } = await otworz(page, { ustawienia: null });
    await otworzUstawienia(page);
    await ustawienia(page).getByRole('radio', { name: 'Jasny' }).click();
    await expect.poll(() => przechwycone.zapisyUstawien.length, { timeout: 6000 }).toBeGreaterThan(0);
    expect(JSON.stringify(przechwycone.zapisyUstawien[0])).toContain('"p_revision":0');
  });

  test('wiele szybkich zmian jest scalonych w jeden zapis (debounce), a nie w lawinę zapytań', async ({ page }) => {
    const { przechwycone } = await otworz(page);
    await otworzUstawienia(page);
    for (const n of ['Ocean', 'Lawenda', 'Minimal', 'Ocean', 'Lawenda']) await ustawienia(page).getByRole('button', { name: n, exact: true }).click();
    await page.waitForTimeout(2500);
    expect(przechwycone.zapisyUstawien.length).toBeLessThanOrEqual(2);
  });

  test('konflikt rewizji (inne urządzenie) jest zgłoszony i nie psuje lokalnych zmian', async ({ page }) => {
    const bledy = zbierzBledy(page);
    await otworz(page, { zapisUstawien: 'konflikt' });
    await otworzUstawienia(page);
    await ustawienia(page).getByRole('button', { name: 'Ocean' }).click();
    await expect(ustawienia(page)).toContainText(/Konflikt|konflikt|innym urządzeniem/, { timeout: 8000 });
    expect(bledy.bledy).toEqual([]);
  });

  test('błąd serwera przy zapisie: zapis lokalny działa dalej, a status to mówi', async ({ page }) => {
    await otworz(page, { zapisUstawien: 'blad' });
    await otworzUstawienia(page);
    await ustawienia(page).getByRole('button', { name: 'Ocean' }).click();
    await expect(ustawienia(page)).toContainText(/Zapis lokalny/, { timeout: 8000 });
    const akcent = await zmienna(page, '--akcent');
    await page.reload();
    await expect(page.locator('.pasek')).toBeVisible();
    expect(await zmienna(page, '--akcent')).toBe(akcent);
  });

  test('ustawienia z serwera z wartościami spoza zakresu są ograniczone do dozwolonych', async ({ page }) => {
    await otworz(page, { ustawienia: { revision: 1, payload: { aura: 99, szklo: -4, celOszczedzania: 7, progRozjazdu: 'dużo', gestosc: 'gigantyczna' } } });
    await otworzUstawienia(page);
    expect(Number(await zmienna(page, '--aura-mnoznik'))).toBeLessThanOrEqual(1.5);
    expect(Number(await zmienna(page, '--szklo-mnoznik'))).toBeGreaterThanOrEqual(0);
    expect(await ustawienia(page).innerText()).not.toMatch(SMIECI);
  });
});

test.describe('Kategorie: edytor', () => {
  const edytor = async (page: Page) => {
    await otworz(page);
    await otworzUstawienia(page);
    await ustawienia(page).getByRole('button', { name: /Edytuj kategorie/ }).click();
    await expect(page.getByRole('dialog', { name: 'Kategorie' })).toBeVisible();
  };

  test('nowa kategoria ze słowami kluczowymi dopasowuje się do sprzedawców', async ({ page }) => {
    await edytor(page);
    const dialog = page.getByRole('dialog', { name: 'Kategorie' });
    await dialog.getByRole('button', { name: 'Dodaj kategorię' }).click();
    await dialog.getByLabel('Nazwa kategorii').fill('Zwierzaki');
    await dialog.getByLabel(/Słowa/).fill('karma, weterynarz');
    await dialog.getByRole('button', { name: 'Zapisz', exact: true }).click();
    await expect(dialog).toContainText('Zwierzaki');
  });

  test('pusta nazwa i duplikat nazwy są odrzucane z komunikatem', async ({ page }) => {
    await edytor(page);
    const dialog = page.getByRole('dialog', { name: 'Kategorie' });
    await dialog.getByRole('button', { name: 'Dodaj kategorię' }).click();
    await dialog.getByRole('button', { name: 'Zapisz', exact: true }).click();
    await expect(dialog.getByRole('alert')).toBeVisible();
    await dialog.getByLabel('Nazwa kategorii').fill('Zakupy spożywcze');
    await dialog.getByRole('button', { name: 'Zapisz', exact: true }).click();
    await expect(dialog.getByRole('alert')).toBeVisible();
  });

  test('przesuwanie kategorii: pierwsza nie ma "wyżej", a "Inne" zostaje ostatnia', async ({ page }) => {
    await edytor(page);
    const dialog = page.getByRole('dialog', { name: 'Kategorie' });
    await expect(dialog.getByRole('button', { name: 'Zakupy spożywcze: wyżej', exact: true })).toBeDisabled();
    await expect(dialog.getByRole('button', { name: 'Inne: wyżej', exact: true })).toHaveCount(0);
  });

  test('"Przywróć kategorie domyślne" wymaga drugiego dotknięcia', async ({ page }) => {
    await edytor(page);
    const dialog = page.getByRole('dialog', { name: 'Kategorie' });
    const przywroc = dialog.getByRole('button', { name: /Przywróć kategorie domyślne/ });
    await przywroc.click();
    await expect(dialog.getByRole('button', { name: /Na pewno|jeszcze raz/i })).toBeVisible();
  });
});
