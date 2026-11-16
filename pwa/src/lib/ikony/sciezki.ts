/** Ścieżki ikon SVG (siatka 24x24, kreska 2, stroke-linecap="round", stroke-linejoin="round"). */
export const SCIEZKI_IKON = {
  ustawienia: 'M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6',
  wyloguj: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9',
  kokpit: 'M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z',
  dom: 'm3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
  wykres: 'M18 20V10M12 20V4M6 20v-6',
  tarcza: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
  ogien: 'M8.5 14.5A2.5 2.5 0 0 0 11 17c1.38 0 2.5-1.12 2.5-2.5 0-.7-.3-1.3-.7-1.8L12 11.5l-.8 1.2c-.4.5-.7 1.1-.7 1.8z M12 2c0 4-5 6-5 10a5 5 0 0 0 10 0c0-4-5-6-5-10z',
  edytuj: 'M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z',
} as const;

export type NazwaIkony = keyof typeof SCIEZKI_IKON;
