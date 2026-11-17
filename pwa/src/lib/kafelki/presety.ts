import type { KonfiguracjaKokpitu } from './typy.ts';

/** Domyślny Start: wartość netto, konta (z gotówką), kategorie, cashflow, płatności i ostatnie operacje. Resztę włączysz w "Edytuj układ". */
export const PRESET_MINIMALNY: KonfiguracjaKokpitu = {
  kolejnosc: ['majatek', 'rachunki', 'kategorie', 'cashflow', 'platnosci', 'transakcje', 'na_dzis', 'koperty', 'subskrypcje', 'nadwyzka', 'runway', 'kredyt', 'podatki', 'czas_wolnosc', 'retencja'],
  ukryte: ['na_dzis', 'koperty', 'subskrypcje', 'nadwyzka', 'runway', 'kredyt', 'podatki', 'czas_wolnosc', 'retencja'],
  wlasne: [],
};

/** Pełny Start: wszystkie kafelki systemowe. */
export const PRESET_PELNY: KonfiguracjaKokpitu = {
  kolejnosc: ['majatek', 'rachunki', 'kategorie', 'cashflow', 'platnosci', 'transakcje', 'na_dzis', 'koperty', 'subskrypcje', 'nadwyzka', 'runway', 'kredyt', 'podatki', 'czas_wolnosc', 'retencja'],
  ukryte: [],
  wlasne: [],
};
