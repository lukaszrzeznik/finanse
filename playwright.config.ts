import { defineConfig, devices } from '@playwright/test';

const PORT = 5290;
/** Fałszywy adres Supabase: żadne zapytanie nie wychodzi do prawdziwej bazy, wszystko przechwytują mocki z e2e/pomoc. */
const SUPABASE_URL = 'https://e2e.supabase.test';

export default defineConfig({
  testDir: 'e2e',
  timeout: 30_000,
  expect: { timeout: 6_000 },
  fullyParallel: true,
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'e2e-raport' }]],
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    channel: 'chrome',
    locale: 'pl-PL',
    timezoneId: 'Europe/Warsaw',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'telefon', use: { ...devices['Pixel 7'], channel: 'chrome' } },
    { name: 'desktop', use: { viewport: { width: 1280, height: 800 } }, testIgnore: /(telefon-only)/ },
  ],
  webServer: {
    command: `npm --prefix pwa run dev -- --port ${PORT} --strictPort`,
    url: `http://127.0.0.1:${PORT}`,
    reuseExistingServer: false,
    timeout: 60_000,
    env: { VITE_SUPABASE_URL: SUPABASE_URL, VITE_SUPABASE_ANON_KEY: 'e2e-anon-key' },
  },
});
