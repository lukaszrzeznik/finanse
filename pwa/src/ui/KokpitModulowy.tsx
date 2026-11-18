import { Fragment, useState } from 'react';
import type { Cykliczna, ZmianyOkresow } from '../lib/analiza/typy.ts';
import type { PodsumowanieAlokacji } from '../lib/alokacja/typy.ts';
import type { Konto, Transakcja } from '../lib/dane/typy.ts';
import type { KonfiguracjaKokpitu } from '../lib/kafelki/typy.ts';
import type { ParametryKredytu } from '../lib/kredyt/typy.ts';
import type { PodsumowanieNetWorth } from '../lib/majatek/obliczNetWorth.ts';
import { DEFINICJE_KAFELKOW } from '../lib/kafelki/stale.ts';
import { przelaczKafelek } from '../lib/kafelki/przelaczKafelek.ts';
import { przesunKafelek } from '../lib/kafelki/przesunKafelek.ts';
import type { WynikNaDzis } from '../lib/naDzis/typy.ts';
import type { WierszBudzetu } from '../lib/budzety/typy.ts';
import type { IdKategorii } from '../lib/kategorie/typy.ts';
import { KafelekKoperty } from './KafelekKoperty.tsx';
import { KafelekSubskrypcje } from './KafelekSubskrypcje.tsx';
import type { AnalizaMiesiecy } from '../lib/analiza/typy.ts';
import type { WierszKategorii } from '../lib/kategorie/typy.ts';
import type { WierszGrupy } from '../lib/kategorie/wgGrup.ts';
import { KafelekCashflow } from './KafelekCashflow.tsx';
import { KafelekKategorie } from './KafelekKategorie.tsx';
import { KafelekNaDzis } from './KafelekNaDzis.tsx';
import { PasekAkcjiStartu } from './PasekAkcjiStartu.tsx';
import { UkryteKafelki } from './UkryteKafelki.tsx';
import { RamkaEdycji } from './RamkaEdycji.tsx';
import { KafelekKredyt } from './KafelekKredyt.tsx';
import { KafelekMajatek } from './KafelekMajatek.tsx';
import { KafelekNadwyzka } from './KafelekNadwyzka.tsx';
import { KafelekRetencja } from './KafelekRetencja.tsx';
import { KafelekWlasny } from './KafelekWlasny.tsx';
import { KartaRunway } from './KartaRunway.tsx';
import { KartaPodatkiB2B } from './KartaPodatkiB2B.tsx';
import { FreedomMultiplier } from './FreedomMultiplier.tsx';
import type { ProfilB2B, WynikPodatkowB2B, WynikRunway } from '../lib/executive/typy.ts';
import { KafelekPlatnosci } from './KafelekPlatnosci.tsx';
import { KafelekRachunki } from './KafelekRachunki.tsx';
import { KafelekTransakcje } from './KafelekTransakcje.tsx';

type Props = {
  konfiguracja: KonfiguracjaKokpitu;
  zmienKonfiguracje: (k: KonfiguracjaKokpitu) => void;
  naDzis: WynikNaDzis;
  celOszczedzania: number;
  otworzNaDzis: () => void;
  zmiany: ZmianyOkresow;
  analiza: AnalizaMiesiecy;
  grupyKategorii: WierszGrupy<WierszKategorii>[];
  otworzKategorie: (kategoria: IdKategorii) => void;
  koperty: WierszBudzetu[];
  tempoMiesiaca: number;
  edytujBudzet: (kategoria: IdKategorii | null) => void;
  wszystkieCykliczne: Cykliczna[];
  otworzDostosuj: () => void;
  otworzRytual?: () => void;
  usunWlasny: (id: string) => void;
  netWorth: PodsumowanieNetWorth;
  kredyt: ParametryKredytu;
  alokacja: PodsumowanieAlokacji;
  runway: WynikRunway;
  podatkiB2B: WynikPodatkowB2B;
  profilB2B: ProfilB2B;
  zmienProfilB2B: (p: ProfilB2B) => void;
  konta: Konto[];
  wybraneKonto: string | null;
  wybierzKonto: (uid: string | null) => void;
  wkrotce: Cykliczna[];
  ostatnie: Transakcja[];
  otworzTransakcje: (t: Transakcja) => void;
  przejdzDoTransakcji: () => void;
  przejdzDoPlanu: () => void;
  przejdzDoHipoteki: () => void;
};

export function KokpitModulowy({
  konfiguracja,
  zmienKonfiguracje,
  naDzis,
  celOszczedzania,
  otworzNaDzis,
  zmiany,
  analiza,
  grupyKategorii,
  otworzKategorie,
  koperty,
  tempoMiesiaca,
  edytujBudzet,
  wszystkieCykliczne,
  otworzDostosuj,
  otworzRytual,
  usunWlasny,
  netWorth,
  kredyt,
  alokacja,
  runway,
  podatkiB2B,
  profilB2B,
  zmienProfilB2B,
  konta,
  wybraneKonto,
  wybierzKonto,
  wkrotce,
  ostatnie,
  otworzTransakcje,
  przejdzDoTransakcji,
  przejdzDoPlanu,
  przejdzDoHipoteki,
}: Props) {
  const { kolejnosc, ukryte, wlasne } = konfiguracja;
  const widoczne = kolejnosc.filter((id) => !ukryte.includes(id));
  const [edycja, ustawEdycje] = useState(false);
  const nazwa = (id: string) => DEFINICJE_KAFELKOW.find(([k]) => k === id)?.[1] ?? wlasne.find((w) => w.id === id)?.tytul ?? id;

  return (
    <div className="kokpit-modulowy">
      <div className={edycja ? "kokpit-siatka kokpit-siatka-edycja" : "kokpit-siatka"}>
        {widoczne.map((id, i) => {
          const zawartosc = (() => {
          if (id === 'na_dzis') {
            return <KafelekNaDzis key={id} wynik={naDzis} celOszczedzania={celOszczedzania} otworzUstawienia={otworzNaDzis} />;
          }

          if (id === 'kategorie') return <KafelekKategorie key={id} grupy={grupyKategorii} otworz={otworzKategorie} />;

          if (id === 'cashflow') return <KafelekCashflow key={id} wplywy={analiza.biezacy.wplywy} wydatki={analiza.biezacy.wydatki} bilans={analiza.biezacy.bilans} stopa={analiza.stopaOszczedzania} zmiana={zmiany.mm?.bilans ?? null} />;

          if (id === 'koperty') {
            return <KafelekKoperty key={id} wiersze={koperty} tempo={tempoMiesiaca} edytuj={edytujBudzet} />;
          }

          if (id === 'subskrypcje') {
            return <KafelekSubskrypcje key={id} cykliczne={wszystkieCykliczne} />;
          }

          if (id === 'majatek') {
            return <KafelekMajatek key={id} netWorth={netWorth} przejdzDoPlanu={przejdzDoPlanu} />;
          }

          if (id === 'runway') {
            return <KartaRunway key={id} runway={runway} otworzRytual={otworzRytual} />;
          }

          if (id === 'kredyt') {
            return <KafelekKredyt key={id} kredyt={kredyt} przejdzDoHipoteki={przejdzDoHipoteki} />;
          }

          if (id === 'podatki') {
            return (
              <KartaPodatkiB2B
                key={id}
                wynik={podatkiB2B}
                profil={profilB2B}
                zmienProfil={zmienProfilB2B}
              />
            );
          }

          if (id === 'czas_wolnosc') {
            return (
              <FreedomMultiplier
                key={id}
                rataKredytu={kredyt.rataMiesieczna}
                kosztyBazy={alokacja.staleKwota}
                dniowkaPoczatkowa={profilB2B.stawkaDniowka}
              />
            );
          }

          if (id === 'nadwyzka') {
            return (
              <KafelekNadwyzka
                key={id}
                zmiana={zmiany.mm?.bilans ?? null}
                wolnaNadwyzka={alokacja.wolnaNadwyzka}
                wplywy={alokacja.wplywy}
                wydatki={alokacja.wydatkiCalkowite}
              />
            );
          }

          if (id === 'retencja') {
            return <KafelekRetencja key={id} retencjaProcent={alokacja.retencjaProcent} />;
          }

          if (id === 'rachunki') return <KafelekRachunki key={id} konta={konta} wybrane={wybraneKonto} wybierz={wybierzKonto} />;

          if (id === 'platnosci') {
            if (!edycja && wkrotce.length === 0) return null;
            return <KafelekPlatnosci key={id} wkrotce={wkrotce} cykliczne={wszystkieCykliczne} />;
          }

          if (id === 'transakcje') return <KafelekTransakcje key={id} ostatnie={ostatnie} konta={konta} otworz={otworzTransakcje} wszystkie={przejdzDoTransakcji} />;

          // Własny kafelek użytkownika
          const w = wlasne.find((k) => k.id === id);
          if (w) {
            return <KafelekWlasny key={id} kafelek={w} usun={() => usunWlasny(id)} />;
          }

          return null;
          })();
          if (!edycja) return <Fragment key={id}>{zawartosc}</Fragment>;
          return (
            <RamkaEdycji
              key={id}
              nazwa={nazwa(id)}
              wGore={i > 0 ? () => zmienKonfiguracje(przesunKafelek(konfiguracja, id, -1)) : undefined}
              wDol={i < widoczne.length - 1 ? () => zmienKonfiguracje(przesunKafelek(konfiguracja, id, 1)) : undefined}
              ukryj={() => zmienKonfiguracje(przelaczKafelek(konfiguracja, id, false))}
            >
              {zawartosc}
            </RamkaEdycji>
          );
        })}
      </div>

      {edycja && <UkryteKafelki ukryte={ukryte} nazwa={nazwa} dodaj={(id) => zmienKonfiguracje(przelaczKafelek(konfiguracja, id, true))} />}

      <PasekAkcjiStartu edycja={edycja} przelacz={() => ustawEdycje(!edycja)} rytual={widoczne.includes('runway') ? otworzRytual : undefined} wlasny={otworzDostosuj} />
    </div>
  );
}
