import type { Budzet } from '../lib/budzety/typy.ts';
import type { Konto, Transakcja } from '../lib/dane/typy.ts';
import type { PodsumowanieAlokacji } from '../lib/alokacja/typy.ts';
import { czyWlasny } from '../lib/analiza/czyWlasny.ts';
import { czyReczna } from '../lib/gotowka/czyReczna.ts';
import type { NowaPozycja } from '../lib/gotowka/typy.ts';
import { PRESET_MINIMALNY, PRESET_PELNY } from '../lib/kafelki/presety.ts';
import { KATEGORIE_DOMYSLNE } from '../lib/kategorie/domyslne.ts';
import { GRUPY_DOMYSLNE } from '../lib/kategorie/grupyDomyslne.ts';
import { dodajRegule } from '../lib/kategorie/dodajRegule.ts';
import { kategoria } from '../lib/kategorie/kategoria.ts';
import { kluczSprzedawcy } from '../lib/kategorie/kluczSprzedawcy.ts';
import type { IdKategorii, Regula } from '../lib/kategorie/typy.ts';
import { usunRegule } from '../lib/kategorie/usunRegule.ts';
import type { ParametryKredytu } from '../lib/kredyt/typy.ts';
import type { OtwartaSzuflada } from '../lib/nawigacja/szuflada.ts';
import { useUstawienia } from '../hooks/useUstawienia.ts';
import { DostosujKokpit } from './DostosujKokpit.tsx';
import { EdytorGrup } from './EdytorGrup.tsx';
import { EdytorKategorii } from './EdytorKategorii.tsx';
import { FormularzBudzetu } from './FormularzBudzetu.tsx';
import { FormularzKredytu } from './FormularzKredytu.tsx';
import { FormularzPozycji } from './FormularzPozycji.tsx';
import { ListaRegulKategorii } from './ListaRegulKategorii.tsx';
import { RytualWyplaty } from './RytualWyplaty.tsx';
import { Szczegoly } from './Szczegoly.tsx';
import { Szuflada } from './Szuflada.tsx';
import { Ustawienia } from './Ustawienia.tsx';
import { UstawieniaNaDzis } from './UstawieniaNaDzis.tsx';

type Props = {
  szuflada: OtwartaSzuflada | null;
  ustaw: (s: OtwartaSzuflada | null) => void;
  konta: Konto[];
  transakcje: Transakcja[];
  transakcjePLN: Transakcja[];
  budzety: Budzet[];
  /** Reguły użytkownika razem z nauczonymi automatycznie (do podglądu kategorii). */
  reguly: Regula[];
  kredyt: ParametryKredytu;
  alokacja: PodsumowanieAlokacji;
  dodaj: (p: NowaPozycja, kategoriaId?: IdKategorii) => Promise<boolean>;
  usun: (id: string) => Promise<boolean>;
  ustawBudzet: (kategoria: IdKategorii, limit: number | null) => Promise<boolean>;
};

/** Wszystkie szuflady aplikacji w jednym miejscu; otwarta jest najwyżej jedna (stan z `szuflada`). */
export function SzufladyAplikacji({ szuflada, ustaw, konta, transakcje, transakcjePLN, budzety, reguly, kredyt, alokacja, dodaj, usun, ustawBudzet }: Props) {
  const { ustawienia, zmien } = useUstawienia();
  const zamknij = () => ustaw(null);
  const jest = (rodzaj: OtwartaSzuflada['rodzaj']) => szuflada?.rodzaj === rodzaj;
  const t = szuflada?.rodzaj === 'transakcja' ? szuflada.transakcja : null;
  const budzet = szuflada?.rodzaj === 'budzet' ? szuflada : null;

  return (
    <>
      <Szuflada otwarta={t !== null} zamknij={zamknij} tytul="Szczegóły transakcji">
        {t && <Szczegoly t={t} waluta={konta.find((k) => k.uid === t.kontoUid)?.waluta}
          usun={czyReczna(t) ? async () => { const ok = await usun(t.id); if (ok) zamknij(); return ok; } : undefined}
          kategoria={t.kwota < 0 && !czyWlasny(t, konta) ? { lista: ustawienia.kategorie, aktualna: kategoria(t, ustawienia.kategorie, reguly), zmien: (id) => {
            zmien({ kategoriePozycji: { ...ustawienia.kategoriePozycji, [t.id]: id }, reguly: czyReczna(t) ? ustawienia.reguly : dodajRegule(ustawienia.reguly, kluczSprzedawcy(t), id) });
            ustaw({ rodzaj: 'transakcja', transakcja: { ...t, kategoriaId: id } });
          } } : undefined} />}
      </Szuflada>
      <Szuflada otwarta={jest('naDzis')} zamknij={zamknij} tytul="Na dziś">
        <UstawieniaNaDzis cel={ustawienia.celOszczedzania} zmien={(celOszczedzania) => zmien({ celOszczedzania })} />
      </Szuflada>
      <Szuflada otwarta={jest('uklad')} zamknij={zamknij} tytul="Dostosuj Kokpit">
        <DostosujKokpit konfiguracja={ustawienia.kokpit} zapisz={(kokpit) => zmien({ kokpit })} zamknij={zamknij} />
      </Szuflada>
      <Szuflada otwarta={jest('kredyt')} zamknij={zamknij} tytul="Kredyt i nieruchomość">
        <FormularzKredytu kredyt={kredyt} zapisz={(k) => zmien({ kredyt: k })} zamknij={zamknij} />
      </Szuflada>
      <Szuflada otwarta={jest('rytual')} zamknij={zamknij} tytul="Rytuał wypłaty">
        <RytualWyplaty kredyt={kredyt} wplywStart={alokacja.wplywy} kosztyStart={alokacja.staleKwota} zamknij={zamknij} />
      </Szuflada>
      <Szuflada otwarta={jest('ustawienia')} zamknij={zamknij} tytul="Ustawienia">
        <Ustawienia edytujKategorie={() => ustaw({ rodzaj: 'kategorie' })} dostosujKokpit={() => ustaw({ rodzaj: 'uklad' })}
          presetKokpitu={(p) => zmien({ kokpit: p === 'minimalny' ? PRESET_MINIMALNY : PRESET_PELNY })} otworzKredyt={() => ustaw({ rodzaj: 'kredyt' })} />
      </Szuflada>
      <Szuflada otwarta={jest('kategorie')} zamknij={zamknij} tytul="Kategorie">
        <EdytorKategorii kategorie={ustawienia.kategorie} grupy={ustawienia.grupy} zapisz={(kategorie) => zmien({ kategorie })} przywroc={() => zmien({ kategorie: KATEGORIE_DOMYSLNE, grupy: GRUPY_DOMYSLNE })} />
        <EdytorGrup grupy={ustawienia.grupy} zapisz={(grupy) => zmien({ grupy })} />
        <ListaRegulKategorii reguly={ustawienia.reguly} kategorie={ustawienia.kategorie} transakcje={transakcjePLN}
          zmien={(kontrahent, kat) => zmien({ reguly: dodajRegule(ustawienia.reguly, kontrahent, kat) })} usun={(kontrahent) => zmien({ reguly: usunRegule(ustawienia.reguly, kontrahent) })} />
      </Szuflada>
      <Szuflada otwarta={budzet !== null} zamknij={zamknij} tytul="Budżet kategorii">
        {budzet && <FormularzBudzetu poczatkowa={budzet.kategoria} kategorie={ustawienia.kategorie} budzety={budzety} zapisz={ustawBudzet} zamknij={zamknij} />}
      </Szuflada>
      <Szuflada otwarta={jest('dodaj')} zamknij={zamknij} tytul="Dodaj gotówkę">
        <FormularzPozycji kategorie={ustawienia.kategorie} reguly={reguly} ostatnie={transakcje.filter(czyReczna)} zapisz={dodaj} zamknij={zamknij} />
      </Szuflada>
    </>
  );
}
