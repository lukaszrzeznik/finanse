import { useMemo, useState } from 'react';
import { useUstawienia } from '../hooks/useUstawienia.ts';
import { dataIso } from '../lib/analiza/dataIso.ts';
import type { Konto, Transakcja } from '../lib/dane/typy.ts';
import type { Regula } from '../lib/kategorie/typy.ts';
import { kategorieOkresu } from '../lib/okres/kategorieOkresu.ts';
import { zrodlaWplywow } from '../lib/analiza/zrodlaWplywow.ts';
import { odbiorcyWydatkow } from '../lib/analiza/odbiorcyWydatkow.ts';
import { analizaOkresu } from '../lib/okres/analizaOkresu.ts';
import { okresDla } from '../lib/okres/okresDla.ts';
import { przesunOkres } from '../lib/okres/przesunOkres.ts';
import type { Granulacja } from '../lib/okres/typy.ts';
import { CoSieZmienilo } from './CoSieZmienilo.tsx';
import type { Migawka } from '../lib/historia/typy.ts';
import { HistoriaSald } from './HistoriaSald.tsx';
import { KierunekOkresow } from './KierunekOkresow.tsx';
import { NawigatorOkresu } from './NawigatorOkresu.tsx';
import { ZestawienieOkresu } from './ZestawienieOkresu.tsx';
import { grupujWgGrup } from '../lib/kategorie/wgGrup.ts';
import { WydatkiWgKategorii } from './WydatkiWgKategorii.tsx';
import { ZrodlaWplywow } from './ZrodlaWplywow.tsx';
import { OdbiorcyWydatkow } from './OdbiorcyWydatkow.tsx';

type Props = { transakcje: Transakcja[]; konta: Konto[]; reguly: Regula[]; migawki: Migawka[] };

/** Analiza: skala (tydzień, miesiąc, rok), zestawienie z porównaniem, kierunek oraz to, co się zmieniło. */
export function EkranAnalizy({ transakcje, konta, reguly, migawki }: Props) {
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
  const kategorieWOkresie = useMemo(() => kategorieOkresu(transakcje, konta, okres, dzisIso, ustawienia.kategorie, reguly), [transakcje, konta, okres, dzisIso, ustawienia.kategorie, reguly]);
  const grupyWOkresie = useMemo(() => grupujWgGrup(kategorieWOkresie, ustawienia.kategorie, ustawienia.grupy), [kategorieWOkresie, ustawienia.kategorie, ustawienia.grupy]);
  const zrodla = useMemo(() => zrodlaWplywow(transakcje, konta, okres.od, okres.do), [transakcje, konta, okres]);
  const odbiorcy = useMemo(() => odbiorcyWydatkow(transakcje, konta, okres.od, okres.do, 10), [transakcje, konta, okres]);
  return (
    <>
      <NawigatorOkresu gran={gran} zmienGran={(g) => { ustawGran(g); ustawWstecz(0); }} etykieta={analiza.etykieta}
        poprzedni={() => ustawWstecz((n) => n + 1)} nastepny={wstecz > 0 ? () => ustawWstecz((n) => n - 1) : null} />
      <ZestawienieOkresu zestawienie={analiza.zestawienie} gran={gran} />
      <div className="analiza-siatka">
        <div className="analiza-kolumna">
          <div className="analiza-pole pole-kategorie"><WydatkiWgKategorii grupy={grupyWOkresie} etykietaOkresu={analiza.etykieta} /></div>
          <div className="analiza-pole pole-kierunek"><KierunekOkresow seria={analiza.seria} kierunek={analiza.kierunek} /></div>
          <div className="analiza-pole pole-historia"><HistoriaSald migawki={migawki} dzisIso={dzisIso} /></div>
        </div>
        <div className="analiza-kolumna">
          <div className="analiza-pole pole-odbiorcy"><OdbiorcyWydatkow odbiorcy={odbiorcy} etykietaOkresu={analiza.etykieta} /></div>
          <div className="analiza-pole pole-zrodla"><ZrodlaWplywow zrodla={zrodla} etykietaOkresu={analiza.etykieta} /></div>
          <div className="analiza-pole pole-zmiany"><CoSieZmienilo rozjazdy={analiza.rozjazdy} ruchy={analiza.ruchy} /></div>
        </div>
      </div>
    </>
  );
}
