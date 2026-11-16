import type { Budzet } from '../budzety/typy.ts';
import type { Transakcja, Zrodlo } from '../dane/typy.ts';
import { KONTO_GOTOWKI_UID } from '../gotowka/stale.ts';
import { generujTransakcje } from './generujTransakcje.ts';
import { KONTA_DEMO } from './stale.ts';
import { wczytajBudzety } from './wczytajBudzety.ts';
import { wczytajReczne } from './wczytajReczne.ts';
import { zapiszBudzety } from './zapiszBudzety.ts';
import { zapiszReczne } from './zapiszReczne.ts';

const dzis = new Date();
const KONTA = KONTA_DEMO(dzis.toISOString());
const BANKOWE = generujTransakcje(dzis);
let reczne: Transakcja[] = wczytajReczne();
let budzety: Budzet[] = wczytajBudzety();

export const zrodloDemo: Zrodlo = {
  konta: async () => KONTA,
  transakcje: async () => [...reczne, ...BANKOWE].sort((a, b) => b.data.localeCompare(a.data)),
  dodaj: async (p) => {
    const t: Transakcja = { id: `r-${Date.now()}-${reczne.length}`, kontoUid: KONTO_GOTOWKI_UID, data: p.data, kwota: p.kwota, kontrahent: p.kontrahent, opis: p.opis, status: 'RĘCZNA' };
    reczne = [t, ...reczne];
    zapiszReczne(reczne);
    return t;
  },
  usun: async (id) => {
    reczne = reczne.filter((t) => t.id !== id);
    zapiszReczne(reczne);
  },
  budzety: async () => budzety,
  ustawBudzet: async (kategoria, limit) => {
    budzety = [...budzety.filter((b) => b.kategoria !== kategoria), ...(limit === null ? [] : [{ kategoria, limit }])];
    zapiszBudzety(budzety);
  },
};
