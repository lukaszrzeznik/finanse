import { kwota } from '../format/kwota.ts';
import { okresyWDopelniaczu } from './okresyWDopelniaczu.ts';
import type { Granulacja, Komunikat, SumyOkresu } from './typy.ts';

type Wejscie = {
  gran: Granulacja;
  teraz: SumyOkresu;
  /** Średnia wydatków z poprzednich okresów albo null, gdy za mało historii. */
  srednia: { srednia: number; okresy: number } | null;
  /** Próg rozjazdu jako ułamek (z ustawień). */
  prog: number;
};

/** Sygnały, że coś odjeżdża od normy: wydatki ponad wpływami oraz odchylenie wydatków od Twojej średniej. Pusta lista = wszystko w normie. */
export function rozjazdyOkresu({ gran, teraz, srednia, prog }: Wejscie): Komunikat[] {
  const wynik: Komunikat[] = [];
  // W skali tygodnia wpływy są nieregularne (np. pensja raz w miesiącu), więc taki alert byłby szumem.
  if (gran !== 'tydzien' && teraz.liczba > 0 && teraz.bilans < 0) wynik.push({ tekst: `Wydatki przewyższają wpływy o ${kwota(Math.abs(teraz.bilans))}.`, ton: 'zly' });
  if (srednia && srednia.srednia > 0) {
    const odchylenie = (teraz.wydatki - srednia.srednia) / srednia.srednia;
    if (Math.abs(odchylenie) >= prog) {
      const procent = Math.round(Math.abs(odchylenie) * 100);
      const nad = odchylenie > 0;
      wynik.push({ tekst: `Wydatki o ${procent}% ${nad ? 'powyżej' : 'poniżej'} Twojej średniej z ostatnich ${okresyWDopelniaczu(srednia.okresy, gran)}.`, ton: nad ? 'zly' : 'dobry' });
    }
  }
  return wynik;
}
