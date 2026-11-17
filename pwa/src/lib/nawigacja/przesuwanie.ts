import type { Ekran } from './typy.ts';

/** Kolejność widoków do przesuwania palcem: Transakcje i Kategorie to dwa widoki jednej zakładki. */
export const KOLEJNOSC_EKRANOW: Ekran[] = ['start', 'transakcje', 'kategorie', 'analiza', 'plan'];

/** Minimalne przesunięcie poziome (px), jego przewaga nad pionowym, maksymalny czas gestu (ms) i margines przy krawędzi ekranu, gdzie system ma własne gesty (px). */
export const PROG_PRZESUNIECIA = { minimalnyRuch: 70, przewaga: 2, maksymalnyCzas: 800, krawedz: 24 };

/** Widok obok bieżącego w danym kierunku (-1 wstecz, 1 dalej) albo null na końcu listy i poza nią (np. Hipoteka). */
export function sasiedniEkran(ekran: Ekran, kierunek: -1 | 1): Ekran | null {
  const i = KOLEJNOSC_EKRANOW.indexOf(ekran);
  return i < 0 ? null : (KOLEJNOSC_EKRANOW[i + kierunek] ?? null);
}

/** Kierunek zmiany widoku po geście: przesunięcie w lewo to dalej (1), w prawo wstecz (-1); 0, gdy gest był za krótki, za wolny, bardziej pionowy albo zaczął się przy krawędzi. */
export function kierunekPrzesuniecia(dx: number, dy: number, czasMs: number, startX: number, szerokosc: number): -1 | 0 | 1 {
  const { minimalnyRuch, przewaga, maksymalnyCzas, krawedz } = PROG_PRZESUNIECIA;
  if (Math.abs(dx) < minimalnyRuch || Math.abs(dx) < przewaga * Math.abs(dy) || czasMs > maksymalnyCzas) return 0;
  if (startX < krawedz || startX > szerokosc - krawedz) return 0;
  return dx < 0 ? 1 : -1;
}
