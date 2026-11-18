import { expect, test } from '@playwright/test';
import { otworz, wejdzNa } from './pomoc/start.ts';

test('podkategorie: szybkie przełączenie i klawiatura zachowują stan oraz blokadę fokusu', async ({ page }) => {
  await otworz(page);
  const grupa = page.locator('.kafelek-kategorie .kategorie-legenda > li').first();
  const przycisk = grupa.locator('button[aria-expanded]');
  const tresc = grupa.locator('.rozwiniecie');
  await expect(tresc).toHaveAttribute('aria-hidden', 'true');
  await expect(tresc.locator('.rozwiniecie-wnetrze')).toHaveAttribute('inert', '');
  await przycisk.click();
  await expect(tresc).toHaveAttribute('aria-hidden', 'false');
  await expect(tresc.locator('.rozwiniecie-wnetrze')).not.toHaveAttribute('inert');
  await przycisk.click();
  await przycisk.click();
  await expect(przycisk).toHaveAttribute('aria-expanded', 'true');
  await przycisk.press('Enter');
  await expect(tresc).toHaveAttribute('data-bez-ruchu', 'true');
  await expect(tresc).toHaveAttribute('aria-hidden', 'true');
  await expect(tresc).toHaveCSS('transition-duration', '0s');
});

test('segmenty: wskaźnik trafia w wybraną opcję, klawiatura przełącza bez przesunięcia', async ({ page }) => {
  await otworz(page, {}, '#analiza');
  const segmenty = page.getByRole('radiogroup', { name: 'Skala analizy' });
  const rok = segmenty.getByRole('radio', { name: 'Rok', exact: true });
  await rok.click();
  await expect(rok).toHaveAttribute('aria-checked', 'true');
  await expect(async () => {
    const wskaznik = await segmenty.locator('.segment-wskaznik').boundingBox();
    const cel = await rok.boundingBox();
    expect(wskaznik).not.toBeNull();
    expect(cel).not.toBeNull();
    if (wskaznik && cel) expect(Math.abs(wskaznik.x - cel.x)).toBeLessThan(2);
  }).toPass();
  await segmenty.getByRole('radio', { name: 'Tydzień', exact: true }).press('Enter');
  await expect(segmenty).toHaveAttribute('data-bez-ruchu', 'true');
  await expect(segmenty.locator('.segment-wskaznik')).toHaveCSS('transition-duration', '0s');
});

test('dialog wyboru: Escape i ponowne otwarcie nie zostawiają blokującej warstwy', async ({ page }) => {
  await otworz(page);
  await wejdzNa(page, 'Transakcje');
  const filtr = page.getByRole('button', { name: /^Rodzaj transakcji:/ });
  await filtr.click();
  await expect(page.getByRole('dialog', { name: 'Rodzaj transakcji', exact: true })).toBeVisible();
  await page.keyboard.press('Escape');
  await filtr.click();
  await expect(page.getByRole('dialog', { name: 'Rodzaj transakcji', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Zamknij wybór', exact: true }).click();
  await expect(page.locator('.wybor-dialog[open]')).toHaveCount(0);
  await wejdzNa(page, 'Start');
  await expect(page.locator('h1')).toContainText('Twój kapitał');
});

test('ograniczony ruch: podkategorie i segmenty działają bez animacji', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await otworz(page);
  const grupa = page.locator('.kafelek-kategorie .kategorie-legenda > li').first();
  await grupa.locator('button[aria-expanded]').click();
  await expect(grupa.locator('.rozwiniecie')).toHaveCSS('transition-duration', '0s');
  await wejdzNa(page, 'Analiza');
  await expect(page.getByRole('radiogroup', { name: 'Skala analizy' }).locator('.segment-wskaznik')).toHaveCSS('transition-duration', '0s');
});

test('dolny pasek: zaznaczenie zachowuje wysokość i porusza się tylko poziomo', async ({ page }) => {
  await otworz(page);
  const nav = page.getByRole('navigation', { name: 'Nawigacja główna' });
  const wskaznik = nav.locator('.wskaznik-doku');
  const poczatek = await wskaznik.boundingBox();
  expect(poczatek).not.toBeNull();
  for (const nazwa of ['Plan', 'Analiza', 'Start', 'Transakcje', 'Plan']) {
    const przycisk = nav.getByRole('button', { name: nazwa, exact: true });
    await przycisk.click();
    const klatki = await wskaznik.evaluate(async (el) => {
      const wynik: { y: number; h: number }[] = [];
      for (let i = 0; i < 12; i++) {
        await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
        const rect = el.getBoundingClientRect();
        wynik.push({ y: rect.y, h: rect.height });
      }
      return wynik;
    });
    if (poczatek) for (const klatka of klatki) {
      expect(Math.abs(klatka.y - poczatek.y)).toBeLessThan(1);
      expect(Math.abs(klatka.h - poczatek.height)).toBeLessThan(1);
    }
    await expect(async () => {
      const aktualny = await wskaznik.boundingBox();
      const cel = await przycisk.boundingBox();
      if (!aktualny || !cel) throw new Error('Brak wskaźnika lub przycisku');
      expect(Math.abs(aktualny.x - cel.x)).toBeLessThan(2);
    }).toPass();
  }
  await nav.getByRole('button', { name: 'Start', exact: true }).press('Enter');
  await expect(wskaznik).toHaveCSS('transition-duration', '0s');
});
