// Ukryty filtr SVG dla refrakcji szkła (Chrome: backdrop-filter: url(#refrakcja)). Inne przeglądarki zostają przy blurze.
import { ID_REFRAKCJI, REFRAKCJA } from '../lib/szklo/ustawienia.ts';

export function FiltrySzkla() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      <filter id={ID_REFRAKCJI} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency={REFRAKCJA.czestotliwosc} numOctaves={REFRAKCJA.oktawy} seed={REFRAKCJA.ziarno} result="szum" />
        <feGaussianBlur in="szum" stdDeviation={REFRAKCJA.wygladzenie} result="mapa" />
        <feDisplacementMap in="SourceGraphic" in2="mapa" scale={REFRAKCJA.skala} xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
  );
}
