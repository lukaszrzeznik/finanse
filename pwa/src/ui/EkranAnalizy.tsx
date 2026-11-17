import { useMemo, useState } from 'react';
import { useUstawienia } from '../hooks/useUstawienia.ts';
import { dataIso } from '../lib/analiza/dataIso.ts';
import type { Konto, Transakcja } from '../lib/dane/typy.ts';
import type { Regula } from '../lib/kategorie/typy.ts';
import { analizaOkresu } from '../lib/okres/analizaOkresu.ts';
import { okresDla } from '../lib/okres/okresDla.ts';
import { przesunOkres } from '../lib/okres/przesunOkres.ts';
import type { Granulacja } from '../lib/okres/typy.ts';
import { CoSieZmienilo } from './CoSieZmienilo.tsx';
import { KierunekOkresow } from './KierunekOkresow.tsx';
import { NawigatorOkresu } from './NawigatorOkresu.tsx';
import { ZestawienieOkresu } from './ZestawienieOkresu.tsx';

type Props = { transakcje: Transakcja[]; konta: Konto[]; reguly: Regula[] };

/** Analiza: skala (tydzień, miesiąc, rok), zestawienie z porównaniem, kierunek oraz to, co się zmieniło. */
export function EkranAnalizy({ transakcje, konta, reguly }: Props) {
  const { ustawienia } = useUstawienia();
  const [gran, ustawGran] = useState<Granulacja>('miesiac');
  const [wstecz, ustawWstecz] = useState(0);
  const dzis = new Date();
  const dzisIso = dataIso(dzis);
  const okres = useMemo(() => przesunOkres(okresDla(gran, new Date()), -wstecz), [gran, wstecz]);
  const analiza = useMemo(
    () => analizaOkresu({ transakcje, konta, kategorie: ustawienia.kategorie, reguly, okres, dzisIso, progRozjazdu: ustawienia.progRozjazdu }),
    [transakcje, konta, ustawienia.kategorie, reguly, ustawienia.progRozjazdu, okres, dzisIso],
  );
  return (
    <>
      <NawigatorOkresu gran={gran} zmienGran={(g) => { ustawGran(g); ustawWstecz(0); }} etykieta={analiza.etykieta}
        poprzedni={() => ustawWstecz((n) => n + 1)} nastepny={wstecz > 0 ? () => ustawWstecz((n) => n - 1) : null} />
      <ZestawienieOkresu zestawienie={analiza.zestawienie} gran={gran} />
      <div className="analiza-szczegoly">
      <KierunekOkresow seria={analiza.seria} kierunek={analiza.kierunek} />
      <CoSieZmienilo rozjazdy={analiza.rozjazdy} ruchy={analiza.ruchy} />
      </div>
    </>
  );
}
