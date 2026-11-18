import { expect, test, type Page } from '@playwright/test';
import { SMIECI, zbierzBledy } from './pomoc/bledy.ts';
import { dzien, transakcja } from './pomoc/dane.ts';
import { otworz, wejdzNa } from './pomoc/start.ts';

const skala = (page: Page, nazwa: 'Tydzień' | 'Miesiąc' | 'Rok') => page.getByRole('radio', { name: nazwa }).click();
const etykieta = (page: Page) => page.locator('.nawigator-okresu .pigulka span');
const wstecz = (page: Page, razy = 1) => (async () => { for (let i = 0; i < razy; i++) await page.getByRole('button', { name: 'Poprzedni okres' }).click(); })();
const wiersz = (page: Page, nazwa: string) => page.locator('.zestawienie-wiersz', { hasText: nazwa });

/** Co miesiąc pensja 1000 i wydatki z `wydatki[m]` (m = 0 to listopad). Wszystko na 10. dnia, więc mieści się w porównaniu do 17. */
const miesiace = (wydatki: number[]) => wydatki.flatMap((w, m) => [transakcja(dzien(m, 2), 1000, 'Pracodawca'), transakcja(dzien(m, 10), -w, 'Biedronka')]);

test.beforeEach(async ({ page }) => { await otworz(page); await wejdzNa(page, 'Analiza'); });

test.describe('Analiza: skale i nawigacja po okresach', () => {
  test('domyślnie bieżący miesiąc z czterema pozycjami zestawienia', async ({ page }) => {
    await expect(etykieta(page)).toHaveText('Listopad 2026');
    await expect(page.locator('.zestawienie-wiersz')).toHaveCount(4);
    await expect(page.getByText('Okres trwa')).toBeVisible();
  });

  test('tydzień zaczyna się w poniedziałek (16–22 lis), rok to 2026', async ({ page }) => {
    await skala(page, 'Tydzień');
    await expect(etykieta(page)).toHaveText('16–22 lis 2026');
    await skala(page, 'Rok');
    await expect(etykieta(page)).toHaveText('2026');
  });

  test('"Następny okres" jest zablokowany w bieżącym okresie i włącza się po cofnięciu', async ({ page }) => {
    const nastepny = page.getByRole('button', { name: 'Następny okres' });
    await expect(nastepny).toBeDisabled();
    await wstecz(page);
    await expect(etykieta(page)).toHaveText('Październik 2026');
    await expect(nastepny).toBeEnabled();
    await expect(page.getByText('Porównanie pełnych okresów')).toBeVisible();
    await nastepny.click();
    await expect(etykieta(page)).toHaveText('Listopad 2026');
  });

  test('przełom roku: 11 miesięcy wstecz to grudzień 2025, a rok wstecz to 2025', async ({ page }) => {
    await wstecz(page, 11);
    await expect(etykieta(page)).toHaveText('Grudzień 2025');
    await skala(page, 'Rok');
    await wstecz(page);
    await expect(etykieta(page)).toHaveText('2025');
  });

  test('zmiana skali wraca do bieżącego okresu', async ({ page }) => {
    await wstecz(page, 3);
    await skala(page, 'Tydzień');
    await expect(etykieta(page)).toHaveText('16–22 lis 2026');
  });

  test('tygodnie przez granicę miesiąca mają zakres z dwóch miesięcy', async ({ page }) => {
    await skala(page, 'Tydzień');
    await wstecz(page, 2); // 2-8 listopada
    await wstecz(page);    // 26 paź – 1 lis
    await expect(etykieta(page)).toHaveText('26 paź – 1 lis 2026');
  });

  test('cofanie głęboko w przeszłość (30 okresów) nie wywraca ekranu i nie daje NaN', async ({ page }) => {
    const bledy = zbierzBledy(page);
    await wstecz(page, 30);
    await expect(page.getByText('Brak danych z poprzedniego okresu')).toBeVisible();
    expect(await page.locator('body').innerText()).not.toMatch(SMIECI);
    expect(bledy.bledy).toEqual([]);
  });

  for (const gran of ['Tydzień', 'Miesiąc', 'Rok'] as const) {
    test(`skala "${gran}": wykres kierunku ma słupki, a ekran nie przewija się w poziomie`, async ({ page }) => {
      await skala(page, gran);
      await expect(page.locator('svg.wykres-miesiecy rect.slupek-wydatki').first()).toBeAttached();
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
    });
  }
});

test.describe('Analiza: porównania i kierunek', () => {
  test('wydatki rosnące kilka miesięcy z rzędu dają czerwony werdykt', async ({ page }) => {
    await otworz(page, { transakcje: miesiace([2000, 1500, 1100, 800, 500]) });
    await wejdzNa(page, 'Analiza');
    await expect(page.locator('.werdykt').first()).toContainText(/Wydatki rosną \d+ miesiące? z rzędu|Wydatki rosną/);
  });

  test('wydatki malejące dają zielony werdykt', async ({ page }) => {
    await otworz(page, { transakcje: miesiace([500, 800, 1100, 1500, 2000]) });
    await wejdzNa(page, 'Analiza');
    await expect(page.locator('.werdykt').first()).toContainText(/maleją|Bilans rośnie/);
  });

  test('za mało historii: werdykt neutralny zamiast zgadywania', async ({ page }) => {
    await otworz(page, { transakcje: miesiace([500]) });
    await wejdzNa(page, 'Analiza');
    await expect(page.locator('.werdykt').first()).toContainText('Za mało historii');
  });

  test('porównanie z poprzednim miesiącem pokazuje procent zmiany z właściwą strzałką', async ({ page }) => {
    await otworz(page, { transakcje: miesiace([300, 200]) });
    await wejdzNa(page, 'Analiza');
    await expect(wiersz(page, 'Wydatki')).toContainText('▲ 50%');
  });

  test('stopa oszczędzania: tylko wpływy dają 100%, tylko wydatki nie dają stopy', async ({ page }) => {
    await otworz(page, { transakcje: [transakcja('2026-11-05', 4000, 'Klient')] });
    await wejdzNa(page, 'Analiza');
    await expect(wiersz(page, 'Oszczędzanie')).toContainText('100%');
    await otworz(page, { transakcje: [transakcja('2026-11-05', -400, 'Biedronka')] });
    await wejdzNa(page, 'Analiza');
    await expect(wiersz(page, 'Oszczędzanie')).toContainText('—');
    expect(await page.locator('body').innerText()).not.toMatch(SMIECI);
  });

  test('rok temu: porównanie r/r pojawia się tylko gdy były dane', async ({ page }) => {
    await otworz(page, { transakcje: [transakcja('2025-11-05', 800, 'Klient'), transakcja('2025-11-08', -200, 'Biedronka'), transakcja('2026-11-05', 1000, 'Klient'), transakcja('2026-11-08', -300, 'Biedronka')] });
    await wejdzNa(page, 'Analiza');
    await expect(wiersz(page, 'Wpływy')).toContainText('r/r');
    await skala(page, 'Tydzień');
    await expect(wiersz(page, 'Wpływy')).not.toContainText('r/r');
  });
});

test.describe('Analiza: rozjazdy i ruchy kategorii', () => {
  test('wydatki przewyższające wpływy w miesiącu są zgłoszone, w tygodniu nie', async ({ page }) => {
    await otworz(page, { transakcje: [transakcja('2026-11-02', 1000, 'Klient'), transakcja('2026-11-10', -1500, 'Biedronka')] });
    await wejdzNa(page, 'Analiza');
    await expect(page.locator('.co-sie-zmienilo')).toContainText('Wydatki przewyższają wpływy o');
    await skala(page, 'Tydzień');
    await expect(page.locator('.co-sie-zmienilo')).not.toContainText('Wydatki przewyższają wpływy');
  });

  test('odchylenie od średniej: próg z ustawień decyduje, czy sygnał się pojawi', async ({ page }) => {
    const dane = miesiace([390, 300, 300, 300, 300]).filter((t) => (t as { data: string }).data <= '2026-11-17');
    await otworz(page, { transakcje: dane });
    await wejdzNa(page, 'Analiza');
    await expect(page.locator('.co-sie-zmienilo')).toContainText(/powyżej Twojej średniej/);
    await otworz(page, { transakcje: dane, ustawienia: { revision: 1, payload: { progRozjazdu: 0.5 } } });
    await wejdzNa(page, 'Analiza');
    await expect(page.locator('.co-sie-zmienilo')).not.toContainText('powyżej Twojej średniej');
  });

  test('największy ruch kategorii jest pokazany z kwotą i procentem', async ({ page }) => {
    await otworz(page, { transakcje: [transakcja('2026-10-05', -100, 'Biedronka'), transakcja('2026-11-05', -400, 'Biedronka'), transakcja('2026-10-06', 5000, 'Klient'), transakcja('2026-11-06', 5000, 'Klient')] });
    await wejdzNa(page, 'Analiza');
    await expect(page.locator('.ruchy-kategorii li').first()).toContainText(/Zakupy spożywcze.*\+300,00\s?zł.*\+300%/s);
  });

  test('brak wyróżniających się zmian: jedno spokojne zdanie', async ({ page }) => {
    await otworz(page, { transakcje: miesiace([500, 500, 500, 500]) });
    await wejdzNa(page, 'Analiza');
    await expect(page.locator('.co-sie-zmienilo')).toContainText('Nic się nie wyróżnia');
  });

  test('pusty miesiąc bez poprzedniego: brak ruchów kategorii zamiast "nowych" kategorii', async ({ page }) => {
    await otworz(page, { transakcje: [transakcja('2026-11-05', -250, 'Biedronka')] });
    await wejdzNa(page, 'Analiza');
    await expect(page.locator('.ruchy-kategorii')).toHaveCount(0);
  });
});
