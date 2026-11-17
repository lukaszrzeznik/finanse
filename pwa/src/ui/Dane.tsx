// Główny widok z danymi: składa małe komponenty i liczy widoki pochodne.
import { useEffect, useMemo, useRef, useState } from 'react';
import { useDane } from '../hooks/useDane.ts';
import { useMiesiac } from '../hooks/useMiesiac.ts';
import { useUstawienia } from '../hooks/useUstawienia.ts';
import { nadchodzace } from '../lib/analiza/nadchodzace.ts';
import { polaczZBudzetami } from '../lib/budzety/polaczZBudzetami.ts';
import { tempoMiesiaca } from '../lib/budzety/tempoMiesiaca.ts';
import { wykryjCykliczne } from '../lib/analiza/wykryjCykliczne.ts';
import type { Transakcja, Zrodlo } from '../lib/dane/typy.ts';
import { czyWlasny } from '../lib/analiza/czyWlasny.ts';
import { czyReczna } from '../lib/gotowka/czyReczna.ts';
import { usunRegule } from '../lib/kategorie/usunRegule.ts';
import { ListaRegulKategorii } from './ListaRegulKategorii.tsx';
import { dodajRegule } from '../lib/kategorie/dodajRegule.ts';
import { kategoria } from '../lib/kategorie/kategoria.ts';
import type { IdKategorii } from '../lib/kategorie/typy.ts';
import { wydatkiWgKategorii } from '../lib/kategorie/wydatkiWgKategorii.ts';
import { analizaMiesiecy } from '../lib/analiza/analizaMiesiecy.ts';
import { zmianyOkresow } from '../lib/analiza/zmianyOkresow.ts';
import { PRESET_MINIMALNY, PRESET_PELNY } from '../lib/kafelki/presety.ts';
import { useEkran } from '../hooks/useEkran.ts';
import { EkranTransakcji } from './EkranTransakcji.tsx';
import { EkranAnalizy } from './EkranAnalizy.tsx';
import { EkranPlanu } from './EkranPlanu.tsx';
import { NaglowekEkranu } from './NaglowekEkranu.tsx';
import type { Ekran } from '../lib/nawigacja/typy.ts';
import { DolnyPasek } from './DolnyPasek.tsx';
import { EdytorKategorii } from './EdytorKategorii.tsx';
import { FormularzBudzetu } from './FormularzBudzetu.tsx';
import { FormularzPozycji } from './FormularzPozycji.tsx';
import { ArbitrazKredytInwestycje } from './ArbitrazKredytInwestycje.tsx';
import { obliczRunway } from '../lib/executive/obliczRunway.ts';
import { obliczPodatkiB2B } from '../lib/executive/obliczPodatkiB2B.ts';
import { wczytajProfilB2B } from '../lib/executive/wczytajProfilB2B.ts';
import { zapiszProfilB2B } from '../lib/executive/zapiszProfilB2B.ts';
import type { ProfilB2B } from '../lib/executive/typy.ts';
import { PortfelMajatku } from './PortfelMajatku.tsx';
import { ScenariuszKapitalu } from './ScenariuszKapitalu.tsx';
import { PrzeplywyKapitalu } from './PrzeplywyKapitalu.tsx';
import { KredytWidok } from './KredytWidok.tsx';
import { FormularzKredytu } from './FormularzKredytu.tsx';
import { AlokacjaWidok } from './AlokacjaWidok.tsx';
import { RytualWyplaty } from './RytualWyplaty.tsx';
import { KokpitModulowy } from './KokpitModulowy.tsx';
import { DostosujKokpit } from './DostosujKokpit.tsx';
import { wczytajKredyt } from '../lib/kredyt/wczytajKredyt.ts';
import { zapiszKredyt } from '../lib/kredyt/zapiszKredyt.ts';
import type { ParametryKredytu } from '../lib/kredyt/typy.ts';
import { wczytajKokpit } from '../lib/kafelki/wczytajKokpit.ts';
import { zapiszKokpit } from '../lib/kafelki/zapiszKokpit.ts';
import type { KonfiguracjaKokpitu } from '../lib/kafelki/typy.ts';
import { obliczNetWorth } from '../lib/majatek/obliczNetWorth.ts';
import { obliczAlokacje } from '../lib/alokacja/obliczAlokacje.ts';
import { liczKapital } from '../lib/kapital/liczKapital.ts';
import { kwota } from '../lib/format/kwota.ts';
import { obliczNaDzis } from '../lib/naDzis/obliczNaDzis.ts';
import { UstawieniaNaDzis } from './UstawieniaNaDzis.tsx';
import { Konta } from './Konta.tsx';
import { Lista } from './Lista.tsx';
import { Nadchodzace } from './Nadchodzace.tsx';
import { StanBledu } from './StanBledu.tsx';
import { Szczegoly } from './Szczegoly.tsx';
import { Szkielet } from './Szkielet.tsx';
import { Szuflada } from './Szuflada.tsx';
import { Ustawienia } from './Ustawienia.tsx';

type Props = { zrodlo: Zrodlo; wyloguj: () => void; demo: boolean };

export function Dane({ zrodlo, wyloguj, demo }: Props) {
  const { stan, konta, blad, ponow, dodaj, usun, ustawBudzet } = useDane(zrodlo);
  const { miesiac, poprzedni, nastepny } = useMiesiac();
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
  const [otwarta, setOtwarta] = useState<Transakcja | null>(null);
  const [dodawanie, setDodawanie] = useState(false);
  const [ustawieniaOtwarte, setUstawieniaOtwarte] = useState(false);
  const { ustawienia, zmien } = useUstawienia();
  const [budzetKategorii, setBudzetKategorii] = useState<{ kategoria: IdKategorii | null } | null>(null);
  const [edytorKategorii, setEdytorKategorii] = useState(false);
  const [kredyt, setKredyt] = useState<ParametryKredytu>(() => wczytajKredyt(demo));
  const [edycjaKredytu, setEdycjaKredytu] = useState(false);
  const [kokpit, setKokpit] = useState<KonfiguracjaKokpitu>(() => wczytajKokpit());
  const [dostosujOtwarte, setDostosujOtwarte] = useState(false);
  const [rytualOtwarte, setRytualOtwarte] = useState(false);
  const [naDzisOtwarte, setNaDzisOtwarte] = useState(false);
  const [profilB2B, setProfilB2B] = useState<ProfilB2B>(() => wczytajProfilB2B());

  const saldo = useMemo(() => konta.filter((k) => !wybrane || k.uid === wybrane).reduce((s, k) => s + k.saldo, 0), [konta, wybrane]);
  const widoczne = useMemo(() => (stan?.transakcje ?? []).filter((t) => !wybrane || t.kontoUid === wybrane), [stan, wybrane]);
  const lista = useMemo(() => widoczne.filter((t) => t.data.startsWith(miesiac)), [widoczne, miesiac]);
  const tempo = useMemo(() => tempoMiesiaca(miesiac, new Date()), [miesiac]);
  const wkrotce = useMemo(() => nadchodzace(wykryjCykliczne(widoczne.filter(t=>konta.some(k=>k.uid===t.kontoUid&&k.waluta==='PLN')), konta, new Date()), new Date(), ustawienia.horyzontNadchodzacych), [widoczne, konta, ustawienia.horyzontNadchodzacych]);
  const transakcjePLN = useMemo(()=>(stan?.transakcje ?? []).filter(t=>konta.some(k=>k.uid===t.kontoUid && k.waluta==='PLN')),[stan,konta]);
  const analiza = useMemo(() => analizaMiesiecy(transakcjePLN, konta, miesiac, new Date()), [stan, konta, miesiac]);
  const zmiany = useMemo(() => zmianyOkresow(transakcjePLN, konta, miesiac, new Date()), [transakcjePLN, konta, miesiac]);
  const wszystkieKategorie = useMemo(() => wydatkiWgKategorii(transakcjePLN, konta, miesiac, ustawienia.kategorie, ustawienia.reguly), [stan, konta, miesiac, ustawienia.kategorie, ustawienia.reguly]);
  const wszystkieBudzety = useMemo(() => polaczZBudzetami(wszystkieKategorie, stan?.budzety ?? [], tempo, ustawienia.kategorie), [wszystkieKategorie, stan, tempo, ustawienia.kategorie]);
  const wszystkieCykliczne = useMemo(() => nadchodzace(wykryjCykliczne(transakcjePLN, konta, new Date()), new Date(), ustawienia.horyzontNadchodzacych), [stan, konta, ustawienia.horyzontNadchodzacych]);
  const cykliczneWszystkie = useMemo(() => wykryjCykliczne(transakcjePLN, konta, new Date()), [transakcjePLN, konta]);
  const kapital = useMemo(()=>liczKapital(stan?.transakcje ?? [],konta,miesiac,ustawienia.kapital),[stan,konta,miesiac,ustawienia.kapital]);
  const netWorth = useMemo(() => obliczNetWorth(konta, kredyt), [konta, kredyt]);
  const alokacja = useMemo(() => {
    const r = (kredyt.oprocentowanieRoczne / 100) / 12;
    const odsetki = kredyt.pozostalyKapital * r;
    const rataKapitalowa = Math.max(0, kredyt.rataMiesieczna - odsetki);
    return obliczAlokacje(transakcjePLN, konta, miesiac, rataKapitalowa);
  }, [transakcjePLN, konta, miesiac, kredyt]);
  const runway = useMemo(() => obliczRunway(saldo, alokacja.staleKwota, kredyt.rataMiesieczna), [saldo, alokacja.staleKwota, kredyt.rataMiesieczna]);
  const podatkiB2B = useMemo(() => obliczPodatkiB2B(alokacja.wplywy, profilB2B), [alokacja.wplywy, profilB2B]);

  const naDzis = useMemo(() => obliczNaDzis({ transakcje: transakcjePLN, konta, miesiac, dzis: new Date(), celOszczedzania: ustawienia.celOszczedzania, cykliczne: wszystkieCykliczne }), [transakcjePLN, konta, miesiac, ustawienia.celOszczedzania, wszystkieCykliczne]);
  const poprzedniPelny = analiza.miesiace[4];
  const poWkrotce = wkrotce.length > 0 ? saldo + wkrotce.reduce((s, c) => s + c.kwota, 0) : null;
  const blokada = otwarta !== null || dodawanie || budzetKategorii !== null || ustawieniaOtwarte || edytorKategorii || edycjaKredytu || dostosujOtwarte || rytualOtwarte || naDzisOtwarte;

  return (
    <>
      <header className="pasek" inert={blokada}><span>finanse</span><span className="akcje-paska"><button type="button" className="przycisk-ikona" aria-label="Ustawienia" title="Ustawienia" onClick={() => setUstawieniaOtwarte(true)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><path d="M5 4v16M12 4v16M19 4v16"/><path d="M2 9h6m1 7h6m1-9h6"/></svg></button><button type="button" className="przycisk-ikona" aria-label="Wyloguj" title="Wyloguj" onClick={wyloguj}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M10 4H5v16h5m4-12 4 4-4 4M9 12h11"/></svg></button></span></header>
      <main className="ekran" inert={blokada}>
        {blad && <StanBledu ponow={ponow} />}
        {!stan && !blad && <Szkielet />}
        {stan && (
          <>
            <NaglowekEkranu ekran={ekran} miesiac={miesiac} poprzedni={poprzedni} nastepny={nastepny}/>{demo&&<p className="uwaga-danych">Dane demonstracyjne · bez połączenia z bankiem</p>}
            <div hidden={ekran !== 'start'}>
              <KokpitModulowy
                konfiguracja={kokpit}
                zmienKonfiguracje={(k) => { setKokpit(k); zapiszKokpit(k); }}
                naDzis={naDzis}
                celOszczedzania={ustawienia.celOszczedzania}
                otworzNaDzis={() => setNaDzisOtwarte(true)}
                koperty={wszystkieBudzety}
                tempoMiesiaca={tempo.udzial}
                edytujBudzet={(kategoria) => setBudzetKategorii({ kategoria })}
                wszystkieCykliczne={cykliczneWszystkie}
                otworzDostosuj={() => setDostosujOtwarte(true)}
                otworzRytual={() => setRytualOtwarte(true)}
                usunWlasny={(id) => {
                  const nowa = { ...kokpit, wlasne: kokpit.wlasne.filter((k) => k.id !== id), kolejnosc: kokpit.kolejnosc.filter((kId) => kId !== id) };
                  setKokpit(nowa); zapiszKokpit(nowa);
                }}
                netWorth={netWorth}
                kredyt={kredyt}
                alokacja={alokacja}
                runway={runway}
                podatkiB2B={podatkiB2B}
                profilB2B={profilB2B}
                zmienProfilB2B={(p) => { setProfilB2B(p); zapiszProfilB2B(p); }}
                konta={konta}
                wybraneKonto={wybrane}
                wybierzKonto={setWybrane}
                wkrotce={wkrotce}
                ostatnie={stan?.transakcje ?? []}
                otworzTransakcje={setOtwarta}
                przejdzDoTransakcji={() => zmienEkran('transakcje')}
                przejdzDoPlanu={() => zmienEkran('plan')}
              />
            </div>
            <div hidden={ekran !== 'transakcje'}><EkranTransakcji key={wejscieHistorii} lista={(stan?.transakcje ?? []).filter(t=>t.data.startsWith(miesiac) && (!filtrKategorii || konta.some(k=>k.uid===t.kontoUid && k.waluta==='PLN')))} konta={konta} kategorie={ustawienia.kategorie} reguly={ustawienia.reguly} otworz={setOtwarta} kategoria={filtrKategorii} zmienKategorie={ustawFiltrKategorii} dodajGotowke={ustawienia.gotowka ? () => setDodawanie(true) : undefined}/></div>
            <div hidden={ekran !== 'analiza'}><PrzeplywyKapitalu kapital={kapital} analiza={analiza}/><EkranAnalizy analiza={analiza} zmiany={zmiany} kategorie={wszystkieKategorie} otworzKategorie={id=>{ ustawFiltrKategorii(id); ustawWejscieHistorii(n=>n+1); zmienEkran('transakcje'); }}/></div>
            <div hidden={ekran !== 'plan'} className="ekran-planu-siatka">
              <KredytWidok
                kredyt={kredyt}
                otworzEdycje={() => setEdycjaKredytu(true)}
                arbitraz={<ArbitrazKredytInwestycje oprocentowanieKredytu={kredyt.oprocentowanieRoczne} />}
              />
              <AlokacjaWidok transakcje={transakcjePLN} konta={konta} miesiac={miesiac} kredyt={kredyt} otworzRytual={() => setRytualOtwarte(true)} />
              <div className="plan-para-modulow">
                <PortfelMajatku />
                <ScenariuszKapitalu key={miesiac} kapital={kapital.netto} wplywy={poprzedniPelny?.wplywy ?? 0} koszty={Math.abs(poprzedniPelny?.wydatki ?? 0)} />
              </div>
            </div>
          </>
        )}
      </main>
      <DolnyPasek ekran={ekran} zmien={zmienEkran} dodaj={() => setDodawanie(true)} ukryty={blokada} />
      <Szuflada otwarta={otwarta !== null} zamknij={() => setOtwarta(null)} tytul="Szczegóły transakcji">
        {otwarta && <Szczegoly t={otwarta} waluta={konta.find(k=>k.uid===otwarta.kontoUid)?.waluta}
          usun={czyReczna(otwarta) ? async () => { const ok = await usun(otwarta.id); if (ok) setOtwarta(null); return ok; } : undefined}
          kategoria={otwarta.kwota < 0 && !czyWlasny(otwarta, konta) ? { lista: ustawienia.kategorie, aktualna: kategoria(otwarta, ustawienia.kategorie, ustawienia.reguly), zmien: (id) => { zmien({kategoriePozycji:{...ustawienia.kategoriePozycji,[otwarta.id]:id},reguly:czyReczna(otwarta)?ustawienia.reguly:dodajRegule(ustawienia.reguly,otwarta.kontrahent,id)});setOtwarta({...otwarta,kategoriaId:id}); } } : undefined} />}
      </Szuflada>
      <Szuflada otwarta={naDzisOtwarte} zamknij={() => setNaDzisOtwarte(false)} tytul="Na dziś">
        <UstawieniaNaDzis cel={ustawienia.celOszczedzania} zmien={(celOszczedzania) => zmien({ celOszczedzania })} />
      </Szuflada>
      <Szuflada otwarta={dostosujOtwarte} zamknij={() => setDostosujOtwarte(false)} tytul="Dostosuj Kokpit">
        <DostosujKokpit konfiguracja={kokpit} zapisz={(nowa) => { setKokpit(nowa); zapiszKokpit(nowa); }} zamknij={() => setDostosujOtwarte(false)} />
      </Szuflada>
      <Szuflada otwarta={edycjaKredytu} zamknij={() => setEdycjaKredytu(false)} tytul="Kredyt i Nieruchomość">
        <FormularzKredytu kredyt={kredyt} zapisz={(k) => { setKredyt(k); zapiszKredyt(k); }} zamknij={() => setEdycjaKredytu(false)} />
      </Szuflada>
      <Szuflada otwarta={rytualOtwarte} zamknij={() => setRytualOtwarte(false)} tytul="Rytuał Wypłaty">
        <RytualWyplaty kredyt={kredyt} zamknij={() => setRytualOtwarte(false)} />
      </Szuflada>
      <Szuflada otwarta={ustawieniaOtwarte} zamknij={() => setUstawieniaOtwarte(false)} tytul="Ustawienia"><Ustawienia edytujKategorie={() => { setUstawieniaOtwarte(false); setEdytorKategorii(true); }} dostosujKokpit={() => { setUstawieniaOtwarte(false); setDostosujOtwarte(true); }} presetKokpitu={(p) => { const nowy = p === 'minimalny' ? PRESET_MINIMALNY : PRESET_PELNY; setKokpit(nowy); zapiszKokpit(nowy); }} /></Szuflada>
      <Szuflada otwarta={edytorKategorii} zamknij={() => setEdytorKategorii(false)} tytul="Kategorie"><EdytorKategorii kategorie={ustawienia.kategorie} zapisz={(kategorie) => zmien({ kategorie })} /><ListaRegulKategorii reguly={ustawienia.reguly} kategorie={ustawienia.kategorie} transakcje={transakcjePLN} zmien={(kontrahent, kategoria) => zmien({ reguly: dodajRegule(ustawienia.reguly, kontrahent, kategoria) })} usun={(kontrahent) => zmien({ reguly: usunRegule(ustawienia.reguly, kontrahent) })} /></Szuflada>
      <Szuflada otwarta={budzetKategorii !== null} zamknij={() => setBudzetKategorii(null)} tytul="Budżet kategorii">
        {budzetKategorii && <FormularzBudzetu poczatkowa={budzetKategorii.kategoria} kategorie={ustawienia.kategorie} budzety={stan?.budzety ?? []} zapisz={ustawBudzet} zamknij={() => setBudzetKategorii(null)} />}
      </Szuflada>
      <Szuflada otwarta={dodawanie} zamknij={() => setDodawanie(false)} tytul="Dodaj gotówkę">
        <FormularzPozycji kategorie={ustawienia.kategorie} reguly={ustawienia.reguly} ostatnie={(stan?.transakcje ?? []).filter(czyReczna)} zapisz={dodaj} zamknij={() => setDodawanie(false)} />
      </Szuflada>
    </>
  );
}
