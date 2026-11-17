import type { KonfiguracjaKokpitu } from './typy.ts';

/** Minimalny Start: tylko to, co najważniejsze na co dzień. Resztę włączysz w "Dostosuj kafelki". */
export const PRESET_MINIMALNY: KonfiguracjaKokpitu = {
  kolejnosc: ['na_dzis', 'koperty', 'rachunki', 'platnosci', 'transakcje', 'subskrypcje', 'majatek', 'nadwyzka', 'runway', 'kredyt', 'podatki', 'czas_wolnosc', 'retencja'],
  ukryte: ['subskrypcje', 'majatek', 'nadwyzka', 'runway', 'kredyt', 'podatki', 'czas_wolnosc', 'retencja'],
  wlasne: [],
};

/** Pełny Start: wszystkie kafelki systemowe. */
export const PRESET_PELNY: KonfiguracjaKokpitu = {
  kolejnosc: ['na_dzis', 'koperty', 'majatek', 'nadwyzka', 'runway', 'kredyt', 'rachunki', 'transakcje', 'platnosci', 'subskrypcje', 'podatki', 'czas_wolnosc', 'retencja'],
  ukryte: [],
  wlasne: [],
};
