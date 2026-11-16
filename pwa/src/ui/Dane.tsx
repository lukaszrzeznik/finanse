// Główny widok z danymi: składa małe komponenty i liczy widoki pochodne.
import { motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { useDane } from '../hooks/useDane.ts';
import { useMiesiac } from '../hooks/useMiesiac.ts';
import { useUstawienia } from '../hooks/useUstawienia.ts';
import { nadchodzace } from '../lib/analiza/nadchodzace.ts';
import { podsumowanie } from '../lib/analiza/podsumowanie.ts';
import { wykryjCykliczne } from '../lib/analiza/wykryjCykliczne.ts';
import { polaczZBudzetami } from '../lib/budzety/polaczZBudzetami.ts';
import { tempoMiesiaca } from '../lib/budzety/tempoMiesiaca.ts';
import type { Transakcja, Zrodlo } from '../lib/dane/typy.ts';
import { czyReczna } from '../lib/gotowka/czyReczna.ts';
import { czyWlasny } from '../lib/analiza/czyWlasny.ts';
import { dodajRegule } from '../lib/kategorie/dodajRegule.ts';
import { kategoria } from '../lib/kategorie/kategoria.ts';
import type { IdKategorii } from '../lib/kategorie/typy.ts';
import { wydatkiWgKategorii } from '../lib/kategorie/wydatkiWgKategorii.ts';
import { wczytajKredyt } from '../lib/kredyt/wczytajKredyt.ts';
import { zapiszKredyt } from '../lib/kredyt/zapiszKredyt.ts';
import type { ParametryKredytu } from '../lib/kredyt/typy.ts';
import { obliczNetWorth } from '../lib/majatek/obliczNetWorth.ts';
import { ZMIANA_MIESIACA } from '../lib/ruch/ustawienia.ts';
import { AlokacjaWidok } from './AlokacjaWidok.tsx';
import { DolnyPasek } from './DolnyPasek.tsx';
import { EdytorKategorii } from './EdytorKategorii.tsx';
import { FormularzBudzetu } from './FormularzBudzetu.tsx';
import { FormularzKredytu } from './FormularzKredytu.tsx';
import { FormularzPozycji } from './FormularzPozycji.tsx';
import { Hero } from './Hero.tsx';
import { Kategorie } from './Kategorie.tsx';
import { Konta } from './Konta.tsx';
import { KredytWidok } from './KredytWidok.tsx';
import { Lista } from './Lista.tsx';
import { Miesiac } from './Miesiac.tsx';
import { Nadchodzace } from './Nadchodzace.tsx';
import { NawigacjaZakladek, type Zakladka } from './NawigacjaZakladek.tsx';
import { PrzyciskIkony } from './PrzyciskIkony.tsx';
import { StanBledu } from './StanBledu.tsx';
import { Szczegoly } from './Szczegoly.tsx';
import { Szkielet } from './Szkielet.tsx';
import { Szuflada } from './Szuflada.tsx';
import { Ustawienia } from './Ustawienia.tsx';

type Props = { zrodlo: Zrodlo; wyloguj?: () => void; demo: boolean };

export function Dane({ zrodlo, wyloguj, demo }: Props) {
  const { stan, konta, blad, ponow, dodaj, usun, ustawBudzet } = useDane(zrodlo);
  const { miesiac, poprzedni, nastepny } = useMiesiac();
  const [wybrane, setWybrane] = useState<string | null>(null);
  const [otwarta, setOtwarta] = useState<Transakcja | null>(null);
  const [dodawanie, setDodawanie] = useState(false);
  const [ustawieniaOtwarte, setUstawieniaOtwarte] = useState(false);
  const { ustawienia, zmien } = useUstawienia();
  const [budzetKategorii, setBudzetKategorii] = useState<{ kategoria: IdKategorii | null } | null>(null);
  const [edytorKategorii, setEdytorKategorii] = useState(false);

  // Nowe stany: Nawigacja zakładek i parametry kredytu
  const [zakladka, setZakladka] = useState<Zakladka>('kokpit');
  const [kredyt, setKredyt] = useState<ParametryKredytu>(() => wczytajKredyt());
  const [edycjaKredytu, setEdycjaKredytu] = useState(false);

  const aktualizujKredyt = (nowyKredyt: ParametryKredytu) => {
    setKredyt(nowyKredyt);
    zapiszKredyt(nowyKredyt);
  };

  const netWorth = useMemo(() => obliczNetWorth(konta, kredyt), [konta, kredyt]);
  const saldo = useMemo(() => konta.filter((k) => !wybrane || k.uid === wybrane).reduce((s, k) => s + k.saldo, 0), [konta, wybrane]);
  const widoczne = useMemo(() => (stan?.transakcje ?? []).filter((t) => !wybrane || t.kontoUid === wybrane), [stan, wybrane]);
  const lista = useMemo(() => widoczne.filter((t) => t.data.startsWith(miesiac)), [widoczne, miesiac]);
  const suma = useMemo(() => podsumowanie(widoczne, konta, miesiac), [widoczne, konta, miesiac]);
  const kategorie = useMemo(() => wydatkiWgKategorii(widoczne, konta, miesiac, ustawienia.kategorie, ustawienia.reguly), [widoczne, konta, miesiac, ustawienia.kategorie, ustawienia.reguly]);
  const tempo = useMemo(() => tempoMiesiaca(miesiac, new Date()), [miesiac]);
  const wierszeBudzetow = useMemo(() => polaczZBudzetami(kategorie, stan?.budzety ?? [], tempo, ustawienia.kategorie), [kategorie, stan, tempo]);
  const wkrotce = useMemo(() => nadchodzace(wykryjCykliczne(widoczne, konta, new Date()), new Date(), ustawienia.horyzontNadchodzacych), [widoczne, konta, ustawienia.horyzontNadchodzacych]);
  const poWkrotce = wkrotce.length > 0 ? saldo + wkrotce.reduce((s, c) => s + c.kwota, 0) : null;
  const blokada = otwarta !== null || dodawanie || budzetKategorii !== null || ustawieniaOtwarte || edytorKategorii || edycjaKredytu;
  const { sekcje } = ustawienia;

  return (
    <>
      <header className="pasek" inert={blokada}>
        <span>finanse{demo ? ' · demo' : ''}</span>
        <span className="akcje-paska">
          <PrzyciskIkony ikona="ustawienia" etykieta="Ustawienia" kliknij={() => setUstawieniaOtwarte(true)} />
          {wyloguj && <PrzyciskIkony ikona="wyloguj" etykieta="Wyloguj" kliknij={wyloguj} />}
        </span>
      </header>

      {/* Przełącznik 3 głównych widoków */}
      <NawigacjaZakladek aktualna={zakladka} zmien={setZakladka} />

      <main className="ekran" inert={blokada}>
        {blad && <StanBledu ponow={ponow} />}
        {!stan && !blad && <Szkielet />}
        {stan && (
          <>
            {zakladka === 'kokpit' && (
              <>
                <Hero saldo={saldo} poWkrotce={poWkrotce} konto={wybrane !== null} majatekNetto={netWorth.majatekNetto} />
                <Konta konta={konta} wybrane={wybrane} wybierz={setWybrane} />
                {sekcje.nadchodzace && <Nadchodzace lista={wkrotce} />}
                <motion.div key={miesiac} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={ZMIANA_MIESIACA}>
                  {sekcje.podsumowanie && <Miesiac suma={suma} />}
                  {sekcje.kategorie && <Kategorie wiersze={wierszeBudzetow} tempo={tempo.udzial} edytuj={(k) => setBudzetKategorii({ kategoria: k })} />}
                  {sekcje.lista && <Lista lista={lista} konta={konta} otworz={setOtwarta} />}
                </motion.div>
              </>
            )}

            {zakladka === 'kredyt' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={ZMIANA_MIESIACA}>
                <KredytWidok kredyt={kredyt} otworzEdycje={() => setEdycjaKredytu(true)} />
              </motion.div>
            )}

            {zakladka === 'alokacja' && (
              <motion.div key={miesiac} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={ZMIANA_MIESIACA}>
                <AlokacjaWidok transakcje={widoczne} konta={konta} miesiac={miesiac} kredyt={kredyt} />
              </motion.div>
            )}
          </>
        )}
      </main>

      <DolnyPasek miesiac={miesiac} poprzedni={poprzedni} nastepny={nastepny} dodaj={() => setDodawanie(true)} ukryty={blokada} />

      <Szuflada otwarta={otwarta !== null} zamknij={() => setOtwarta(null)} tytul="Szczegóły transakcji">
        {otwarta && <Szczegoly t={otwarta}
          usun={czyReczna(otwarta) ? async () => { const ok = await usun(otwarta.id); if (ok) setOtwarta(null); return ok; } : undefined}
          kategoria={otwarta.kwota < 0 && !czyWlasny(otwarta, konta) ? { lista: ustawienia.kategorie, aktualna: kategoria(otwarta, ustawienia.kategorie, ustawienia.reguly), zmien: (id) => zmien({ reguly: dodajRegule(ustawienia.reguly, otwarta.kontrahent, id) }) } : undefined} />}
      </Szuflada>

      <Szuflada otwarta={edycjaKredytu} zamknij={() => setEdycjaKredytu(false)} tytul="Kredyt i Nieruchomość">
        <FormularzKredytu kredyt={kredyt} zapisz={aktualizujKredyt} zamknij={() => setEdycjaKredytu(false)} />
      </Szuflada>

      <Szuflada otwarta={ustawieniaOtwarte} zamknij={() => setUstawieniaOtwarte(false)} tytul="Ustawienia">
        <Ustawienia edytujKategorie={() => { setUstawieniaOtwarte(false); setEdytorKategorii(true); }} />
      </Szuflada>

      <Szuflada otwarta={edytorKategorii} zamknij={() => setEdytorKategorii(false)} tytul="Kategorie">
        <EdytorKategorii kategorie={ustawienia.kategorie} zapisz={(kategorie) => zmien({ kategorie })} />
      </Szuflada>

      <Szuflada otwarta={budzetKategorii !== null} zamknij={() => setBudzetKategorii(null)} tytul="Budżet kategorii">
        {budzetKategorii && <FormularzBudzetu poczatkowa={budzetKategorii.kategoria} kategorie={ustawienia.kategorie} budzety={stan?.budzety ?? []} zapisz={ustawBudzet} zamknij={() => setBudzetKategorii(null)} />}
      </Szuflada>

      <Szuflada otwarta={dodawanie} zamknij={() => setDodawanie(false)} tytul="Dodaj gotówkę">
        <FormularzPozycji zapisz={dodaj} zamknij={() => setDodawanie(false)} />
      </Szuflada>
    </>
  );
}
