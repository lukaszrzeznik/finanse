/** Największy i najmniejszy rozmiar napisu w środku koła (jednostki viewBox 120) oraz szerokość dziury koła, w której napis musi się zmieścić. */
const MAKSYMALNY = 13;
const MINIMALNY = 7;
const SZEROKOSC_DZIURY = 70;
/** Średnia szerokość pogrubionego znaku względem jego rozmiaru (cyfry, spacja twarda, przecinek, „zł”). */
const SZEROKOSC_ZNAKU = 0.62;

/** Rozmiar napisu sumy w środku koła: standardowy dla krótkich kwot, mniejszy dla długich (np. „14 966,16 zł”), żeby nie wychodził poza koło. */
export function rozmiarSumyKola(napis: string): number {
  const potrzebny = SZEROKOSC_DZIURY / (Math.max(1, napis.length) * SZEROKOSC_ZNAKU);
  return Math.max(MINIMALNY, Math.min(MAKSYMALNY, Math.round(potrzebny * 10) / 10));
}
