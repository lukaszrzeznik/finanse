// Parametry filtra refrakcji szkła (atrybuty SVG nie czytają zmiennych CSS, więc są tutaj). Reszta wyglądu szkła: tokeny.css.
export const REFRAKCJA = { skala: 14, czestotliwosc: '0.011 0.018', oktawy: 2, ziarno: 7, wygladzenie: 2.2 } as const;
export const ID_REFRAKCJI = 'refrakcja';
