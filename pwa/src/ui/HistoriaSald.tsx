import { useMemo, useState } from 'react';
import { kwota } from '../lib/format/kwota.ts';
import { serieSald } from '../lib/historia/serieSald.ts';
import type { Migawka, ZakresHistorii } from '../lib/historia/typy.ts';
import { zakresHistorii } from '../lib/historia/zakresHistorii.ts';
import { ZAKRESY } from '../lib/historia/zakresy.ts';
import { Segmenty } from './Segmenty.tsx';
import { WykresSald } from './WykresSald.tsx';

type Props = { migawki: Migawka[]; dzisIso: string };

/** Środki na kontach w czasie (serwis na VPS zapisuje saldo co dzień). Bez co najmniej dwóch dni historii sekcji nie pokazujemy. */
export function HistoriaSald({ migawki, dzisIso }: Props) {
  const [zakres, ustawZakres] = useState<ZakresHistorii>('kwartal');
  const wszystkie = useMemo(() => serieSald(migawki, 'PLN'), [migawki]);
  const punkty = useMemo(() => zakresHistorii(wszystkie, zakres, dzisIso), [wszystkie, zakres, dzisIso]);
  const pierwszy = punkty[0], ostatni = punkty.at(-1);
  if (wszystkie.length < 2) return null;
  const zmiana = pierwszy && ostatni ? ostatni.saldo - pierwszy.saldo : 0;
  const czySzacunek = punkty.some((p) => p.szacunek);
  return (
    <section className="panel" aria-label="Środki na kontach w czasie">
      <div className="panel-naglowek"><h2>Środki na kontach w czasie</h2></div>
      <Segmenty etykieta="Zakres historii sald" opcje={ZAKRESY} wartosc={zakres} zmien={ustawZakres} />
      {punkty.length >= 2 && ostatni ? (
        <>
          <WykresSald punkty={punkty} />
          <p className={`werdykt ${zmiana >= 0 ? 'dobry' : 'zly'}`} role="status">
            Teraz {kwota(ostatni.saldo)}; w tym zakresie {zmiana >= 0 ? '+' : ''}{kwota(zmiana)}.
          </p>
          {czySzacunek && <p className="drobny-opis">Linia przerywana to szacunek odtworzony z transakcji, nie odczyt salda.</p>}
        </>
      ) : <p className="drobny-opis">Za mało zapisanych dni w tym zakresie.</p>}
    </section>
  );
}
