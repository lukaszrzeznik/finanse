// Główny widok z danymi: składa małe komponenty i liczy widoki pochodne.
import { useEffect, useRef, useState } from 'react';
import type { OtwartaSzuflada } from '../lib/nawigacja/szuflada.ts';
import { SzufladyAplikacji } from './SzufladyAplikacji.tsx';
import { useDane } from '../hooks/useDane.ts';
import { useModelFinansowy } from '../hooks/useModelFinansowy.ts';
import { wybierzKredyt } from '../lib/kredyt/wybierzKredyt.ts';
import { useMiesiac } from '../hooks/useMiesiac.ts';
import { najstarszyMiesiac } from '../lib/miesiac/najstarszyMiesiac.ts';
import { useUstawienia } from '../hooks/useUstawienia.ts';
import type { Zrodlo } from '../lib/dane/typy.ts';
import { useEkran } from '../hooks/useEkran.ts';
import { EkranTransakcji } from './EkranTransakcji.tsx';
import { EkranAnalizy } from './EkranAnalizy.tsx';
import { EkranKategorii } from './EkranKategorii.tsx';
import { dodajRegule } from '../lib/kategorie/dodajRegule.ts';
import { dodajReguly } from '../lib/kategorie/dodajReguly.ts';
import { NaglowekEkranu } from './NaglowekEkranu.tsx';
import type { Ekran } from '../lib/nawigacja/typy.ts';
import { DolnyPasek } from './DolnyPasek.tsx';
import { PortfelMajatku } from './PortfelMajatku.tsx';
import { PrzyciskMotywu } from './PrzyciskMotywu.tsx';
import { PrzyciskWylogowania } from './PrzyciskWylogowania.tsx';
import { PasekSynchronizacji } from './PasekSynchronizacji.tsx';
import { PrzyciskZgraj } from './PrzyciskZgraj.tsx';
import { EkranHipoteki } from './EkranHipoteki.tsx';
import { PrzyciskHipoteki } from './PrzyciskHipoteki.tsx';
import { AlokacjaWidok } from './AlokacjaWidok.tsx';
import { PrzelacznikWidokow } from './PrzelacznikWidokow.tsx';
import { usePrzesuwanie } from '../hooks/usePrzesuwanie.ts';
import { KokpitModulowy } from './KokpitModulowy.tsx';
import { StanBledu } from './StanBledu.tsx';
import { Szkielet } from './Szkielet.tsx';

type Props = { zrodlo: Zrodlo; wyloguj: () => void };

export function Dane({ zrodlo, wyloguj }: Props) {
  const { stan, konta, blad, ponow, dodaj, usun, ustawBudzet } = useDane(zrodlo);
  const { miesiac, poprzedni, nastepny } = useMiesiac(najstarszyMiesiac(stan?.transakcje ?? []));
  const { ekran, zmien: przejdz } = useEkran();
  const [filtrKategorii, ustawFiltrKategorii] = useState('');
  const [wejscieHistorii, ustawWejscieHistorii] = useState(0);
  const przewiniecia = useRef<Partial<Record<Ekran, number>>>({});
  const poprzedniEkran = useRef(ekran);
  const zmienEkran = (nowy: Ekran) => {
    przewiniecia.current[ekran] = window.scrollY;
    przejdz(nowy);
  };
  useEffect(() => {
    if (poprzedniEkran.current === ekran) return;
    poprzedniEkran.current = ekran;
    window.scrollTo({ top: przewiniecia.current[ekran] ?? 0, behavior: 'instant' });
  }, [ekran]);
  const [wybrane, setWybrane] = useState<string | null>(null);
  const [szuflada, ustawSzuflade] = useState<OtwartaSzuflada | null>(null);
  const otworz = (rodzaj: 'dodaj' | 'ustawienia' | 'uklad' | 'rytual' | 'naDzis' | 'kredyt') => ustawSzuflade({ rodzaj });
  const { ustawienia, zmien } = useUstawienia();

  const kredyt = wybierzKredyt(ustawienia.kredyt);
  const kokpit = ustawienia.kokpit;
  const profilB2B = ustawienia.profilB2B;
  const m = useModelFinansowy({ transakcje: stan?.transakcje ?? [], budzety: stan?.budzety ?? [], konta, miesiac, wybrane, ustawienia, kredyt });
  const { rozstrzygniecia, efektywneReguly, grupyMiesiaca, tempo, wkrotce, analiza, zmiany, koperty, netWorth, alokacja, runway, podatkiB2B: wynikB2B, naDzis } = m;
  const blokada = szuflada !== null;
  usePrzesuwanie(ekran, zmienEkran, !blokada);

  return (
    <>
      <header className="pasek" inert={blokada}><span>finanse</span><span className="akcje-paska"><PrzyciskZgraj zgraj={zrodlo.zgraj} odswiez={ponow} /><button type="button" className="przycisk-ikona" aria-label="Ustawienia" title="Ustawienia" onClick={() => otworz('ustawienia')}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><path d="M5 4v16M12 4v16M19 4v16"/><path d="M2 9h6m1 7h6m1-9h6"/></svg></button><PrzyciskMotywu /><PrzyciskWylogowania wyloguj={wyloguj} /></span></header>
      <main className="ekran" inert={blokada}>
        {stan?.synchronizacja && <PasekSynchronizacji stan={stan.synchronizacja} zawsze={ekran === 'start'} />}
        {blad && <StanBledu ponow={ponow} />}
        {!stan && !blad && <Szkielet />}
        {stan && (
          <>
            <NaglowekEkranu ekran={ekran} miesiac={miesiac} poprzedni={poprzedni} nastepny={nastepny}/>{(ekran === 'transakcje' || ekran === 'kategorie') && <PrzelacznikWidokow ekran={ekran} zmien={zmienEkran} doRozstrzygniecia={rozstrzygniecia.nieznane.length} />}
            <div hidden={ekran !== 'start'}>
              <KokpitModulowy
                konfiguracja={kokpit}
                zmienKonfiguracje={(kokpit) => zmien({ kokpit })}
                naDzis={naDzis}
                celOszczedzania={ustawienia.celOszczedzania}
                otworzNaDzis={() => otworz('naDzis')}
                zmiany={zmiany}
                analiza={analiza}
                grupyKategorii={grupyMiesiaca}
                otworzKategorie={(id) => { ustawFiltrKategorii(id); ustawWejscieHistorii((n) => n + 1); zmienEkran('transakcje'); }}
                koperty={koperty}
                tempoMiesiaca={tempo.udzial}
                edytujBudzet={(kategoria) => ustawSzuflade({ rodzaj: 'budzet', kategoria })}
                wszystkieCykliczne={m.cykliczne}
                otworzDostosuj={() => otworz('uklad')}
                otworzRytual={() => otworz('rytual')}
                usunWlasny={(id) => {
                  const nowa = { ...kokpit, wlasne: kokpit.wlasne.filter((k) => k.id !== id), kolejnosc: kokpit.kolejnosc.filter((kId) => kId !== id) };
                  zmien({ kokpit: nowa });
                }}
                netWorth={netWorth}
                kredyt={kredyt}
                alokacja={alokacja}
                runway={runway}
                podatkiB2B={wynikB2B}
                profilB2B={profilB2B}
                zmienProfilB2B={(p) => zmien({ profilB2B: p })}
                konta={konta}
                wybraneKonto={wybrane}
                wybierzKonto={setWybrane}
                wkrotce={wkrotce}
                ostatnie={stan?.transakcje ?? []}
                otworzTransakcje={(transakcja) => ustawSzuflade({ rodzaj: 'transakcja', transakcja })}
                przejdzDoTransakcji={() => zmienEkran('transakcje')}
                przejdzDoPlanu={() => zmienEkran('plan')}
                przejdzDoHipoteki={() => zmienEkran('hipoteka')}
              />
            </div>
            <div hidden={ekran !== 'transakcje'}><EkranTransakcji key={wejscieHistorii} lista={(stan?.transakcje ?? []).filter(t=>t.data.startsWith(miesiac) && (!filtrKategorii || konta.some(k=>k.uid===t.kontoUid && k.waluta==='PLN')))} konta={konta} kategorie={ustawienia.kategorie} reguly={efektywneReguly} otworz={(transakcja) => ustawSzuflade({ rodzaj: 'transakcja', transakcja })} kategoria={filtrKategorii} zmienKategorie={ustawFiltrKategorii} dodajGotowke={ustawienia.gotowka ? () => otworz('dodaj') : undefined}/></div>
            <div hidden={ekran !== 'kategorie'}><EkranKategorii rozstrzygniecia={rozstrzygniecia} kategorie={ustawienia.kategorie} wybierz={(klucz, kat) => zmien({ reguly: dodajRegule(ustawienia.reguly, klucz, kat) })} wybierzWiele={(pary) => zmien({ reguly: dodajReguly(ustawienia.reguly, pary) })} edytujKategorie={() => ustawSzuflade({ rodzaj: 'kategorie' })} /></div>
            <div hidden={ekran !== 'analiza'}><EkranAnalizy transakcje={m.pln} konta={konta} reguly={efektywneReguly} migawki={stan?.migawki ?? []} /></div>
            <div hidden={ekran !== 'hipoteka'}><EkranHipoteki kredyt={kredyt} wroc={() => zmienEkran('plan')} edytuj={() => otworz('kredyt')} /></div>
            <div hidden={ekran !== 'plan'} className="ekran-planu-siatka">
              <PrzyciskHipoteki kredyt={kredyt} otworz={() => zmienEkran('hipoteka')} />
              <AlokacjaWidok transakcje={m.pln} konta={konta} miesiac={miesiac} kredyt={kredyt} otworzRytual={() => otworz('rytual')} />
              <div className="plan-para-modulow">
                <PortfelMajatku />
              </div>
            </div>
          </>
        )}
      </main>
      <DolnyPasek ekran={ekran} zmien={zmienEkran} dodaj={() => otworz('dodaj')} ukryty={blokada} />
      <SzufladyAplikacji szuflada={szuflada} ustaw={ustawSzuflade} konta={konta} transakcje={stan?.transakcje ?? []} transakcjePLN={m.pln} budzety={stan?.budzety ?? []} reguly={efektywneReguly} kredyt={kredyt} alokacja={alokacja} dodaj={dodaj} usun={usun} ustawBudzet={ustawBudzet} />
    </>
  );
}
