import type { KonfiguracjaKokpitu } from './typy.ts';

/** Minimalny Start: tylko to, co najważniejsze na co dzień. Resztę włączysz w "Dostosuj kafelki". */
export const PRESET_MINIMALNY: KonfiguracjaKokpitu = {
  kolejnosc: ['rachunki', 'platnosci', 'transakcje', 'majatek', 'nadwyzka', 'runway', 'kredyt', 'podatki', 'czas_wolnosc', 'retencja'],
  ukryte: ['majatek', 'nadwyzka', 'runway', 'kredyt', 'podatki', 'czas_wolnosc', 'retencja'],
  wlasne: [],
};

/** Pełny Start: wszystkie kafelki systemowe. */
export const PRESET_PELNY: KonfiguracjaKokpitu = {
  kolejnosc: ['majatek', 'nadwyzka', 'runway', 'kredyt', 'rachunki', 'transakcje', 'platnosci', 'podatki', 'czas_wolnosc', 'retencja'],
  ukryte: [],
  wlasne: [],
};
