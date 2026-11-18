import { useUstawienia } from './useUstawienia.ts';
import { useEffect, useMemo, useState } from 'react';
import type { Budzet } from '../lib/budzety/typy.ts';
import type { StanSynchronizacji } from '../lib/synchronizacja/typy.ts';
import type { Migawka } from '../lib/historia/typy.ts';
import type { Konto, Transakcja, Zrodlo } from '../lib/dane/typy.ts';
import { czyReczna } from '../lib/gotowka/czyReczna.ts';
import { kontoGotowki } from '../lib/gotowka/kontoGotowki.ts';
import type { NowaPozycja } from '../lib/gotowka/typy.ts';
import type { IdKategorii } from '../lib/kategorie/typy.ts';

type Stan = { konta: Konto[]; transakcje: Transakcja[]; budzety: Budzet[]; migawki: Migawka[]; synchronizacja: StanSynchronizacji | null };

/** Ładuje dane, dokłada wirtualne konto Gotówka i udostępnia zapis pozycji ręcznych oraz budżetów. */
export function useDane(zrodlo: Zrodlo) {
  const { ustawienia, zmien } = useUstawienia();
  const [stan, setStan] = useState<Stan | null>(null);
  const [blad, setBlad] = useState(false);
  const [proba, setProba] = useState(0);

  useEffect(() => {
    let zywy = true;
    setBlad(false);
    Promise.all([zrodlo.konta(), zrodlo.transakcje(), zrodlo.budzety(), zrodlo.migawki(), zrodlo.stanSynchronizacji()]).then(
      ([konta, transakcje, budzety, migawki, synchronizacja]) => { if (zywy) setStan({ konta, transakcje, budzety, migawki, synchronizacja }); },
      () => { if (zywy) setBlad(true); },
    );
    return () => { zywy = false; };
  }, [zrodlo, proba]);

  const pokazGotowke = ustawienia.gotowka || Boolean(stan?.transakcje.some(czyReczna));
  const konta = useMemo(() => (stan ? [...stan.konta, ...(pokazGotowke ? [kontoGotowki(stan.transakcje.filter(czyReczna))] : [])] : []), [stan, pokazGotowke]);

  async function dodaj(p: NowaPozycja, kategoriaId?: string): Promise<boolean> {
    try {
      const t = await zrodlo.dodaj(p);
      if (kategoriaId) zmien({ kategoriePozycji: { ...ustawienia.kategoriePozycji, [t.id]: kategoriaId } });
      setStan((s) => (s ? { ...s, transakcje: [t, ...s.transakcje] } : s));
      return true;
    } catch { return false; }
  }

  async function usun(id: string): Promise<boolean> {
    try {
      await zrodlo.usun(id);
      setStan((s) => (s ? { ...s, transakcje: s.transakcje.filter((t) => t.id !== id) } : s));
      return true;
    } catch { return false; }
  }

  async function ustawBudzet(kategoria: IdKategorii, limit: number | null): Promise<boolean> {
    try {
      await zrodlo.ustawBudzet(kategoria, limit);
      setStan((s) => (s ? { ...s, budzety: [...s.budzety.filter((b) => b.kategoria !== kategoria), ...(limit === null ? [] : [{ kategoria, limit }])] } : s));
      return true;
    } catch { return false; }
  }

  const widok = useMemo(() => stan ? { ...stan, transakcje: stan.transakcje.map(t=>({ ...t, kategoriaId: ustawienia.kategoriePozycji[t.id] })) } : null, [stan, ustawienia.kategoriePozycji]);
  return { stan: widok, konta, blad, ponow: () => setProba((n) => n + 1), dodaj, usun, ustawBudzet };
}
