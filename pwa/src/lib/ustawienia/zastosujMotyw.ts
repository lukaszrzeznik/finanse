import { kolorNaAkcencie } from './kolorNaAkcencie.ts';
import { MNOZNIK_GESTOSCI } from './stale.ts';
import type { Ustawienia } from './typy.ts';

/** Jedyne miejsce, w którym ustawienia nadpisują tokeny wyglądu (--akcent, --aura-mnoznik, --szklo-mnoznik, --gestosc). Reszta w tokeny.css. */
export function zastosujMotyw(u: Ustawienia, el: HTMLElement = document.documentElement): void {
  el.dataset.motyw = u.motyw;
  if (u.akcent) { el.style.setProperty('--akcent', u.akcent); el.style.setProperty('--na-akcencie', kolorNaAkcencie(u.akcent)); }
  else { el.style.removeProperty('--akcent'); el.style.removeProperty('--na-akcencie'); }
  el.style.setProperty('--aura-mnoznik', String(u.aura));
  el.style.setProperty('--szklo-mnoznik', String(u.szklo));
  el.style.setProperty('--gestosc', String(MNOZNIK_GESTOSCI[u.gestosc]));
}
