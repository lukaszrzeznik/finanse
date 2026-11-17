import type { KonfiguracjaKokpitu } from './typy.ts';

/** Zamienia kafelek miejscami z najbliższym WIDOCZNYM sąsiadem (-1 = wyżej, 1 = niżej); na brzegu nic nie zmienia. */
export function przesunKafelek(k: KonfiguracjaKokpitu, id: string, kierunek: -1 | 1): KonfiguracjaKokpitu {
  const od = k.kolejnosc.indexOf(id);
  if (od < 0) return k;
  let cel = od + kierunek;
  while (cel >= 0 && cel < k.kolejnosc.length && k.ukryte.includes(k.kolejnosc[cel] ?? '')) cel += kierunek;
  const sasiad = k.kolejnosc[cel];
  if (sasiad === undefined) return k;
  const kolejnosc = [...k.kolejnosc];
  kolejnosc[od] = sasiad;
  kolejnosc[cel] = id;
  return { ...k, kolejnosc };
}
