import { expect, test, type Page } from '@playwright/test';
import { zbierzBledy } from './pomoc/bledy.ts';
import { otworz, wejdzNa } from './pomoc/start.ts';

const h1 = (page: Page) => page.locator('h1');

test.describe('Nawigacja: adresy i historia przeglądarki', () => {
  const ADRESY: [string, string][] = [['#transakcje', 'Transakcje'], ['#kategorie', 'Kategorie'], ['#analiza', 'Twoje finanse w liczbach'], ['#plan', 'Plan budowania kapitału'], ['#hipoteka', 'Hipoteka']];
  for (const [hash, tytul] of ADRESY) {
    test(`bezpośrednie wejście na ${hash} otwiera właściwy ekran`, async ({ page }) => {
      await otworz(page, {}, hash);
      await expect(h1(page)).toHaveText(tytul);
    });
  }

  for (const hash of ['#nie-ma-takiego', '#', '#<script>', '#analiza/../plan', '#ANALIZA']) {
    test(`nieznany adres "${hash}" wraca na Start bez błędu`, async ({ page }) => {
      const bledy = zbierzBledy(page);
      await otworz(page, {}, hash);
      await expect(page.locator('.pasek')).toBeVisible();
      expect(bledy.bledy).toEqual([]);
    });
  }

  test('przycisk Wstecz i Dalej przeglądarki przechodzą między zakładkami', async ({ page }) => {
    await otworz(page);
    await wejdzNa(page, 'Analiza');
    await wejdzNa(page, 'Plan');
    await page.goBack();
    await expect(h1(page)).toHaveText('Twoje finanse w liczbach');
    await page.goBack();
    await expect(h1(page)).toHaveText('Twój kapitał. Twój kierunek.');
    await page.goForward();
    await expect(h1(page)).toHaveText('Twoje finanse w liczbach');
  });

  test('ręczna zmiana hasha w pasku adresu przełącza ekran', async ({ page }) => {
    await otworz(page);
    await page.evaluate(() => { window.location.hash = 'plan'; });
    await expect(h1(page)).toHaveText('Plan budowania kapitału');
  });

  test('wielokrotne szybkie klikanie zakładek nie gubi stanu ani nie rzuca błędów', async ({ page }) => {
    const bledy = zbierzBledy(page);
    await otworz(page);
    for (let i = 0; i < 6; i++) for (const e of ['Transakcje', 'Analiza', 'Plan', 'Start'] as const) await wejdzNa(page, e);
    await expect(h1(page)).toHaveText('Twój kapitał. Twój kierunek.');
    expect(bledy.bledy).toEqual([]);
  });

  test('przewinięcie ekranu jest zapamiętane po powrocie na zakładkę', async ({ page }) => {
    await otworz(page);
    await page.evaluate(() => window.scrollTo(0, 600));
    const y = await page.evaluate(() => window.scrollY);
    test.skip(y < 100, 'ekran za krótki, żeby sprawdzić przewijanie');
    await wejdzNa(page, 'Analiza');
    await wejdzNa(page, 'Start');
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(y - 50);
  });
});

test.describe('Nawigacja: dolny pasek i szuflady', () => {
  test('aktywna zakładka ma aria-current, a pozostałe nie', async ({ page }) => {
    await otworz(page);
    const nav = page.getByRole('navigation', { name: 'Nawigacja główna' });
    await expect(nav.getByRole('button', { name: 'Start' })).toHaveAttribute('aria-current', 'page');
    await wejdzNa(page, 'Plan');
    await expect(nav.getByRole('button', { name: 'Plan' })).toHaveAttribute('aria-current', 'page');
    await expect(nav.getByRole('button', { name: 'Start' })).not.toHaveAttribute('aria-current', 'page');
  });

  test('otwarta szuflada ukrywa dolny pasek i blokuje tło', async ({ page }) => {
    await otworz(page);
    await page.getByRole('button', { name: 'Ustawienia', exact: true }).click();
    await expect(page.locator('.nawigacja-dolna')).toHaveClass(/ukryty/);
    await expect(page.locator('.pasek')).toHaveAttribute('inert', '');
  });

  test('Tab w szufladzie zostaje w szufladzie (pułapka fokusu)', async ({ page }) => {
    await otworz(page);
    await page.getByRole('button', { name: 'Ustawienia', exact: true }).click();
    const dialog = page.getByRole('dialog', { name: 'Ustawienia' });
    await expect(dialog).toBeVisible();
    for (let i = 0; i < 40; i++) await page.keyboard.press('Tab');
    expect(await page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]'))).toBe(true);
  });

  test('tylko jedna szuflada naraz: przejście Ustawienia → Kategorie zamienia, a nie nakłada', async ({ page }) => {
    await otworz(page);
    await page.getByRole('button', { name: 'Ustawienia', exact: true }).click();
    await page.getByRole('dialog', { name: 'Ustawienia' }).getByRole('button', { name: /Edytuj kategorie/ }).click();
    await expect(page.getByRole('dialog', { name: 'Kategorie' })).toBeVisible();
    await expect(page.getByRole('dialog')).toHaveCount(1);
  });
});

test.describe('Dopasowanie do ekranów (RWD)', () => {
  const ROZMIARY = [[320, 568], [360, 740], [412, 915], [768, 1024], [1280, 800], [844, 390]] as const;
  const EKRANY = ['Start', 'Transakcje', 'Analiza', 'Plan'] as const;
  for (const [szer, wys] of ROZMIARY) {
    test(`${szer}×${wys}: żaden ekran nie przewija się w poziomie`, async ({ page }) => {
      await page.setViewportSize({ width: szer, height: wys });
      await otworz(page);
      for (const e of EKRANY) {
        await wejdzNa(page, e);
        await page.waitForTimeout(150);
        const nadmiar = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect(nadmiar, `${e} przy ${szer}px`).toBeLessThanOrEqual(1);
      }
    });
  }

  test('dolny pasek mieści się w szerokości ekranu nawet przy 320 px', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await otworz(page);
    const ramka = await page.locator('.zakladki').boundingBox();
    expect(ramka).not.toBeNull();
    expect((ramka?.x ?? 0)).toBeGreaterThanOrEqual(-1);
    expect((ramka?.x ?? 0) + (ramka?.width ?? 0)).toBeLessThanOrEqual(321);
  });

  test('powiększony tekst (200%) nie ukrywa głównych kontrolek', async ({ page }) => {
    await otworz(page);
    await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
    await expect(page.getByRole('button', { name: 'Ustawienia', exact: true })).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'Nawigacja główna' })).toBeVisible();
  });

  test('tryb ciemny i jasny systemu: aplikacja startuje w obu bez błędów', async ({ page }) => {
    const bledy = zbierzBledy(page);
    for (const schemat of ['dark', 'light'] as const) {
      await page.emulateMedia({ colorScheme: schemat });
      await otworz(page);
      await expect(page.locator('.kafelek-kokpitu').first()).toBeVisible();
    }
    expect(bledy.bledy).toEqual([]);
  });

  test('ograniczony ruch (prefers-reduced-motion) nie psuje animowanych liczb i szuflad', async ({ page }) => {
    const bledy = zbierzBledy(page);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await otworz(page);
    await page.getByRole('button', { name: 'Ustawienia', exact: true }).click();
    await expect(page.getByRole('dialog', { name: 'Ustawienia' })).toBeVisible();
    await page.keyboard.press('Escape');
    expect(bledy.bledy).toEqual([]);
  });
});

test.describe('Offline i sieć', () => {
  test('po załadowaniu aplikacja przełącza zakładki bez sieci (dane są już w pamięci)', async ({ page, context }) => {
    await otworz(page);
    await context.setOffline(true);
    for (const e of ['Transakcje', 'Analiza', 'Plan', 'Start'] as const) {
      await wejdzNa(page, e);
      await expect(h1(page)).toBeVisible();
    }
  });

  test('utrata sieci w trakcie zapisu ustawień nie wywraca aplikacji, a zmiana zostaje lokalnie', async ({ page, context }) => {
    const bledy = zbierzBledy(page);
    await otworz(page);
    await page.getByRole('button', { name: 'Ustawienia', exact: true }).click();
    await context.setOffline(true);
    await page.getByRole('dialog', { name: 'Ustawienia' }).getByRole('button', { name: 'Ocean', exact: true }).click();
    await page.waitForTimeout(1500);
    await expect(page.getByRole('dialog', { name: 'Ustawienia' })).toBeVisible();
    expect(bledy.bledy.filter((e) => !/Failed to fetch|NetworkError|ERR_INTERNET/i.test(e))).toEqual([]);
  });
});

test.describe('Prywatność i bezpieczeństwo', () => {
  test('przejście przez wszystkie ekrany nie wysyła żadnych zapytań poza backend aplikacji', async ({ page }) => {
    const { przechwycone } = await otworz(page);
    for (const e of ['Transakcje', 'Analiza', 'Plan', 'Start'] as const) await wejdzNa(page, e);
    expect(przechwycone.poza).toEqual([]);
  });

  test('w localStorage są tylko ustawienia i sesja (żadnych kluczy API ani danych bankowych)', async ({ page }) => {
    await otworz(page);
    const wpisy = await page.evaluate(() => Object.entries(localStorage).map(([k, v]) => `${k}=${v}`));
    expect(wpisy.every((w) => /^(finanse\.ustawienia:|sb-)/.test(w))).toBe(true);
    expect(wpisy.join('\n')).not.toMatch(/service_role|private_key|BEGIN (RSA )?PRIVATE|IBAN|PL\d{26}/);
  });

  test('klucz z zapytań do backendu to tylko publiczny klucz anon, a nie klucz serwisowy', async ({ page }) => {
    const klucze = new Set<string>();
    page.on('request', (r) => { const k = r.headers()['apikey']; if (k) klucze.add(k); });
    await otworz(page);
    expect([...klucze]).toEqual(['e2e-anon-key']);
  });
});
