import { expect, test, type Page } from '@playwright/test';
import { transakcja } from './pomoc/dane.ts';
import { otworz, wejdzNa } from './pomoc/start.ts';

const karta = (page: Page, nazwa: string) => page.getByRole('region', { name: nazwa }).filter({ visible: true });
const wiersze = (page: Page, nazwa: string) => karta(page, nazwa).locator('.zrodlo-wiersz');
const NADAWCY = ['Alfa', 'Beta', 'Gamma', 'Delta', 'Epsilon', 'Zeta'].map((n, i) => transakcja('2026-11-10', 1000 - i * 100, n));
const ODBIORCY = ['Sklep A', 'Sklep B', 'Sklep C', 'Sklep D', 'Sklep E'].map((n, i) => transakcja('2026-11-11', -(500 - i * 50), n));

test.describe('Analiza: dokąd płyną i skąd wpływają pieniądze (limit 3 + „Pokaż więcej”)', () => {
  test('wpływy: widać 3 największe, a „Pokaż więcej (3)” rozwija resztę i „Pokaż mniej” zwija', async ({ page }) => {
    await otworz(page, { transakcje: NADAWCY });
    await wejdzNa(page, 'Analiza');
    await expect(wiersze(page, 'Skąd wpływają pieniądze')).toHaveCount(3);
    await expect(wiersze(page, 'Skąd wpływają pieniądze').first()).toContainText('Alfa');
    const wiecej = karta(page, 'Skąd wpływają pieniądze').getByRole('button', { name: 'Pokaż więcej (3)' });
    await expect(wiecej).toHaveAttribute('aria-expanded', 'false');
    await wiecej.click();
    await expect(wiersze(page, 'Skąd wpływają pieniądze')).toHaveCount(6);
    await karta(page, 'Skąd wpływają pieniądze').getByRole('button', { name: 'Pokaż mniej' }).click();
    await expect(wiersze(page, 'Skąd wpływają pieniądze')).toHaveCount(3);
  });

  test('wydatki: ta sama zasada, rozwijanie jednej karty nie rusza drugiej', async ({ page }) => {
    await otworz(page, { transakcje: [...NADAWCY, ...ODBIORCY] });
    await wejdzNa(page, 'Analiza');
    await expect(wiersze(page, 'Dokąd płyną pieniądze')).toHaveCount(3);
    await karta(page, 'Dokąd płyną pieniądze').getByRole('button', { name: 'Pokaż więcej (2)' }).click();
    await expect(wiersze(page, 'Dokąd płyną pieniądze')).toHaveCount(5);
    await expect(wiersze(page, 'Skąd wpływają pieniądze')).toHaveCount(3);
  });

  test('trzy pozycje lub mniej: bez przycisku', async ({ page }) => {
    await otworz(page, { transakcje: NADAWCY.slice(0, 3) });
    await wejdzNa(page, 'Analiza');
    await expect(wiersze(page, 'Skąd wpływają pieniądze')).toHaveCount(3);
    await expect(karta(page, 'Skąd wpływają pieniądze').getByRole('button')).toHaveCount(0);
  });
});
