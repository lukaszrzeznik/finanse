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
import { dodajRegule } from '../lib/kategorie/dodajRegule.ts';
import { kategoria } from '../lib/kategorie/kategoria.ts';
import type { IdKategorii } from '../lib/kategorie/typy.ts';
import { wydatkiWgKategorii } from '../lib/kategorie/wydatkiWgKategorii.ts';
import { analizaMiesiecy } from '../lib/analiza/analizaMiesiecy.ts';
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
import { PanelKapitalu } from './PanelKapitalu.tsx';
import { PlanKapitalu } from './PlanKapitalu.tsx';
import { PortfelMajatku } from './PortfelMajatku.tsx';
import { ScenariuszKapitalu } from './ScenariuszKapitalu.tsx';
import { PrzeplywyKapitalu } from './PrzeplywyKapitalu.tsx';
import { liczKapital } from '../lib/kapital/liczKapital.ts';
import { kwota } from '../lib/format/kwota.ts';
import { Hero } from './Hero.tsx';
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

  const saldo = useMemo(() => konta.filter((k) => !wybrane || k.uid === wybrane).reduce((s, k) => s + k.saldo, 0), [konta, wybrane]);
  const widoczne = useMemo(() => (stan?.transakcje ?? []).filter((t) => !wybrane || t.kontoUid === wybrane), [stan, wybrane]);
  const lista = useMemo(() => widoczne.filter((t) => t.data.startsWith(miesiac)), [widoczne, miesiac]);
  const tempo = useMemo(() => tempoMiesiaca(miesiac, new Date()), [miesiac]);
  const wkrotce = useMemo(() => nadchodzace(wykryjCykliczne(widoczne.filter(t=>konta.some(k=>k.uid===t.kontoUid&&k.waluta==='PLN')), konta, new Date()), new Date(), ustawienia.horyzontNadchodzacych), [widoczne, konta, ustawienia.horyzontNadchodzacych]);
  const transakcjePLN = useMemo(()=>(stan?.transakcje ?? []).filter(t=>konta.some(k=>k.uid===t.kontoUid && k.waluta==='PLN')),[stan,konta]);
  const analiza = useMemo(() => analizaMiesiecy(transakcjePLN, konta, miesiac, new Date()), [stan, konta, miesiac]);
  const wszystkieKategorie = useMemo(() => wydatkiWgKategorii(transakcjePLN, konta, miesiac, ustawienia.kategorie, ustawienia.reguly), [stan, konta, miesiac, ustawienia.kategorie, ustawienia.reguly]);
  const wszystkieBudzety = useMemo(() => polaczZBudzetami(wszystkieKategorie, stan?.budzety ?? [], tempo, ustawienia.kategorie), [wszystkieKategorie, stan, tempo, ustawienia.kategorie]);
  const wszystkieCykliczne = useMemo(() => nadchodzace(wykryjCykliczne(transakcjePLN, konta, new Date()), new Date(), ustawienia.horyzontNadchodzacych), [stan, konta, ustawienia.horyzontNadchodzacych]);
  const kapital = useMemo(()=>liczKapital(stan?.transakcje ?? [],konta,miesiac,ustawienia.kapital),[stan,konta,miesiac,ustawienia.kapital]);
  const poprzedniPelny = analiza.miesiace[4];
  const poWkrotce = wkrotce.length > 0 ? saldo + wkrotce.reduce((s, c) => s + c.kwota, 0) : null;
  const blokada = otwarta !== null || dodawanie || budzetKategorii !== null || ustawieniaOtwarte || edytorKategorii;
  const { sekcje } = ustawienia;

  return (
    <>
      <header className="pasek" inert={blokada}><span>finanse{demo ? ' · demo' : ''}</span><span className="akcje-paska"><button type="button" className="link" onClick={() => setUstawieniaOtwarte(true)}>Ustawienia</button><button type="button" className="link" onClick={wyloguj}>Wyloguj</button></span></header>
      <main className="ekran" inert={blokada}>
        {blad && <StanBledu ponow={ponow} />}
        {!stan && !blad && <Szkielet />}
        {stan && (
          <>
            <NaglowekEkranu ekran={ekran} miesiac={miesiac} poprzedni={poprzedni} nastepny={nastepny}/>
            <div hidden={ekran !== 'start'}>
              <PanelKapitalu pokazPrzeplywy={sekcje.podsumowanie} kapital={kapital} profil={ustawienia.kapital} niepelny={analiza.niepelny} plan={()=>zmienEkran('plan')}/>
              <div className="tytul-sekcji"><h2>Twoje rachunki</h2><p className="cichy">Wybór konta filtruje ostatnie transakcje poniżej.</p></div>
              {wybrane && <Hero saldo={saldo} poWkrotce={konta.find(k=>k.uid===wybrane)?.waluta === 'PLN' ? poWkrotce : null} konto waluta={konta.find(k=>k.uid===wybrane)?.waluta}/>}
              <Konta konta={konta} wybrane={wybrane} wybierz={setWybrane}/>

              {sekcje.nadchodzace && <Nadchodzace lista={wkrotce}/>}
              {sekcje.kategorie && <section className="panel"><h2>Rezerwa i płynność</h2><div className="kapital-podzial"><div><span>Twoja rezerwa</span><b className="liczby">{kwota(ustawienia.kapital.rezerwa)}</b></div><div><span>Salda PLN po odjęciu rezerwy</span><b className="liczby">{kwota(kapital.plynne-ustawienia.kapital.rezerwa)}</b></div></div><p className="cichy">Nie odjęto przyszłych zobowiązań ani planowanych inwestycji.</p><button className="link" onClick={()=>zmienEkran('plan')}>Zmień rezerwę ↗</button></section>}
              {sekcje.lista && <><div className="tytul-sekcji wiersz-tytulu"><h2>Ostatnie transakcje</h2><button className="link" onClick={()=>{ ustawFiltrKategorii(''); ustawWejscieHistorii(n=>n+1); zmienEkran('transakcje'); }}>Wszystkie ›</button></div><Lista lista={lista.slice(0,5)} konta={konta} otworz={setOtwarta}/></>}
            </div>
            <div hidden={ekran !== 'transakcje'}><EkranTransakcji key={wejscieHistorii} lista={(stan?.transakcje ?? []).filter(t=>t.data.startsWith(miesiac) && (!filtrKategorii || konta.some(k=>k.uid===t.kontoUid && k.waluta==='PLN')))} konta={konta} kategorie={ustawienia.kategorie} reguly={ustawienia.reguly} otworz={setOtwarta} kategoria={filtrKategorii} zmienKategorie={ustawFiltrKategorii}/></div>
            <div hidden={ekran !== 'analiza'}><PrzeplywyKapitalu kapital={kapital} analiza={analiza}/><EkranAnalizy analiza={analiza} kategorie={wszystkieKategorie} otworzKategorie={id=>{ ustawFiltrKategorii(id); ustawWejscieHistorii(n=>n+1); zmienEkran('transakcje'); }}/></div>
            <div hidden={ekran !== 'plan'}><PlanKapitalu/><PortfelMajatku/><ScenariuszKapitalu key={miesiac} kapital={kapital.netto} wplywy={poprzedniPelny.wplywy} koszty={Math.abs(poprzedniPelny.wydatki)}/><details className="budzety-szczegoly"><summary>Budżety kategorii i przewidywane opłaty</summary><EkranPlanu budzety={wszystkieBudzety} tempo={tempo.udzial} cykliczne={wszystkieCykliczne} edytuj={kategoria=>setBudzetKategorii({kategoria})}/></details></div>
          </>
        )}
      </main>
      <DolnyPasek ekran={ekran} zmien={zmienEkran} dodaj={() => setDodawanie(true)} ukryty={blokada} />
      <Szuflada otwarta={otwarta !== null} zamknij={() => setOtwarta(null)} tytul="Szczegóły transakcji">
        {otwarta && <Szczegoly t={otwarta} waluta={konta.find(k=>k.uid===otwarta.kontoUid)?.waluta}
          usun={czyReczna(otwarta) ? async () => { const ok = await usun(otwarta.id); if (ok) setOtwarta(null); return ok; } : undefined}
          kategoria={otwarta.kwota < 0 && !czyWlasny(otwarta, konta) ? { lista: ustawienia.kategorie, aktualna: kategoria(otwarta, ustawienia.kategorie, ustawienia.reguly), zmien: (id) => { if (czyReczna(otwarta)) { zmien({ kategoriePozycji: {...ustawienia.kategoriePozycji, [otwarta.id]: id} }); setOtwarta({...otwarta,kategoriaId:id}); } else zmien({ reguly: dodajRegule(ustawienia.reguly, otwarta.kontrahent, id) }); } } : undefined} />}
      </Szuflada>
      <Szuflada otwarta={ustawieniaOtwarte} zamknij={() => setUstawieniaOtwarte(false)} tytul="Ustawienia"><Ustawienia edytujKategorie={() => { setUstawieniaOtwarte(false); setEdytorKategorii(true); }} /></Szuflada>
      <Szuflada otwarta={edytorKategorii} zamknij={() => setEdytorKategorii(false)} tytul="Kategorie"><EdytorKategorii kategorie={ustawienia.kategorie} zapisz={(kategorie) => zmien({ kategorie })} /></Szuflada>
      <Szuflada otwarta={budzetKategorii !== null} zamknij={() => setBudzetKategorii(null)} tytul="Budżet kategorii">
        {budzetKategorii && <FormularzBudzetu poczatkowa={budzetKategorii.kategoria} kategorie={ustawienia.kategorie} budzety={stan?.budzety ?? []} zapisz={ustawBudzet} zamknij={() => setBudzetKategorii(null)} />}
      </Szuflada>
      <Szuflada otwarta={dodawanie} zamknij={() => setDodawanie(false)} tytul="Dodaj gotówkę">
        <FormularzPozycji kategorie={ustawienia.kategorie} reguly={ustawienia.reguly} ostatnie={(stan?.transakcje ?? []).filter(czyReczna)} zapisz={dodaj} zamknij={() => setDodawanie(false)} />
      </Szuflada>
    </>
  );
}
