import type { Ekran } from '../lib/nawigacja/typy.ts';

export function IkonaEkranu({ ekran }: { ekran: Ekran }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {ekran === 'start' && <><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z" /></>}
    {ekran === 'transakcje' && <><path d="M4 7h15m-4-4 4 4-4 4M20 17H5m4-4-4 4 4 4" /></>}
    {ekran === 'kategorie' && <><path d="M3 12V4h8l10 10-8 8Z"/><circle cx="7.5" cy="8.5" r="1.2"/></>}
    {ekran === 'analiza' && <><path d="M5 20V12m7 8V4m7 16V8" /></>}
    {ekran === 'plan' && <><rect x="4" y="5" width="16" height="16" rx="4"/><path d="M8 3v4m8-4v4M4 11h16m-12 5 2 2 5-4"/></>}
  </svg>;
}
