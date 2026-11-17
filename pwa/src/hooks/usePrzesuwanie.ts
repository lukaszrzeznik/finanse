import { useEffect, useRef } from 'react';
import { kierunekPrzesuniecia, sasiedniEkran } from '../lib/nawigacja/przesuwanie.ts';
import type { Ekran } from '../lib/nawigacja/typy.ts';

/** Elementy, na których przesunięcie ma robić swoje (suwaki, pola, listy wyboru), a nie zmieniać widok. */
const WYLACZONE = 'input, textarea, select, dialog, [role="slider"], [data-bez-przesuwania]';

/** Przesunięcie palcem w lewo lub w prawo zmienia widok obok kliknięcia w zakładkę. Nie blokuje przewijania w pionie (słuchacze pasywne). */
export function usePrzesuwanie(ekran: Ekran, zmien: (e: Ekran) => void, wlaczony: boolean): void {
  const start = useRef<{ x: number; y: number; t: number } | null>(null);
  const aktualny = useRef({ ekran, zmien });
  aktualny.current = { ekran, zmien };
  useEffect(() => {
    if (!wlaczony) return;
    const poczatek = (e: TouchEvent) => {
      const dotyk = e.touches[0];
      const cel = e.target;
      start.current = e.touches.length === 1 && dotyk && !(cel instanceof Element && cel.closest(WYLACZONE)) ? { x: dotyk.clientX, y: dotyk.clientY, t: e.timeStamp } : null;
    };
    const koniec = (e: TouchEvent) => {
      const s = start.current, dotyk = e.changedTouches[0];
      start.current = null;
      if (!s || !dotyk) return;
      const kierunek = kierunekPrzesuniecia(dotyk.clientX - s.x, dotyk.clientY - s.y, e.timeStamp - s.t, s.x, window.innerWidth);
      const dalej = kierunek === 0 ? null : sasiedniEkran(aktualny.current.ekran, kierunek);
      if (dalej) aktualny.current.zmien(dalej);
    };
    document.addEventListener('touchstart', poczatek, { passive: true });
    document.addEventListener('touchend', koniec, { passive: true });
    return () => { document.removeEventListener('touchstart', poczatek); document.removeEventListener('touchend', koniec); };
  }, [wlaczony]);
}
