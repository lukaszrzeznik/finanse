import type { KonfiguracjaKokpitu } from './typy.ts';

/** Pokazuje albo ukrywa kafelek; nowo pokazany ląduje na końcu układu, żeby nie spychać reszty. */
export function przelaczKafelek(k: KonfiguracjaKokpitu, id: string, widoczny: boolean): KonfiguracjaKokpitu {
  if (!k.kolejnosc.includes(id)) return k;
  if (!widoczny) return k.ukryte.includes(id) ? k : { ...k, ukryte: [...k.ukryte, id] };
  return { ...k, ukryte: k.ukryte.filter((x) => x !== id), kolejnosc: [...k.kolejnosc.filter((x) => x !== id), id] };
}
