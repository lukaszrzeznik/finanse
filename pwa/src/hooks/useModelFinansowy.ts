import { useMemo } from 'react';
import { analizaMiesiecy } from '../lib/analiza/analizaMiesiecy.ts';
import { nadchodzace } from '../lib/analiza/nadchodzace.ts';
import { wykryjCykliczne } from '../lib/analiza/wykryjCykliczne.ts';
import { zmianyOkresow } from '../lib/analiza/zmianyOkresow.ts';
import { obliczAlokacje } from '../lib/alokacja/obliczAlokacje.ts';
import { polaczZBudzetami } from '../lib/budzety/polaczZBudzetami.ts';
import { tempoMiesiaca } from '../lib/budzety/tempoMiesiaca.ts';
import type { Budzet } from '../lib/budzety/typy.ts';
import type { Konto, Transakcja } from '../lib/dane/typy.ts';
import { obliczPodatkiB2B } from '../lib/executive/obliczPodatkiB2B.ts';
import { obliczRunway } from '../lib/executive/obliczRunway.ts';
import { rozstrzygnij } from '../lib/kategorie/rozstrzygnij.ts';
import { grupujWgGrup } from '../lib/kategorie/wgGrup.ts';
import { wydatkiWgKategorii } from '../lib/kategorie/wydatkiWgKategorii.ts';
import { liczKapital } from '../lib/kapital/liczKapital.ts';
import type { ParametryKredytu } from '../lib/kredyt/typy.ts';
import { obliczNetWorth } from '../lib/majatek/obliczNetWorth.ts';
import { obliczNaDzis } from '../lib/naDzis/obliczNaDzis.ts';
import type { Ustawienia } from '../lib/ustawienia/typy.ts';

type Wejscie = {
  transakcje: Transakcja[];
  budzety: Budzet[];
  konta: Konto[];
  miesiac: string;
  /** Wybrane konto albo null = wszystkie. */
  wybrane: string | null;
  ustawienia: Ustawienia;
  kredyt: ParametryKredytu;
};

/** Jeden model finansowy: wszystkie liczby ekranów liczone raz, z jednego wejścia (dane + ustawienia + kredyt). */
export function useModelFinansowy({ transakcje, budzety, konta, miesiac, wybrane, ustawienia, kredyt }: Wejscie) {
  const { kategorie, reguly, horyzontNadchodzacych, kapital: profilKapitalu, celOszczedzania, profilB2B } = ustawienia;
  const pln = useMemo(() => transakcje.filter((t) => konta.some((k) => k.uid === t.kontoUid && k.waluta === 'PLN')), [transakcje, konta]);
  const saldo = useMemo(() => konta.filter((k) => !wybrane || k.uid === wybrane).reduce((s, k) => s + k.saldo, 0), [konta, wybrane]);
  const tempo = useMemo(() => tempoMiesiaca(miesiac, new Date()), [miesiac]);
  const cykliczne = useMemo(() => wykryjCykliczne(pln, konta, new Date()), [pln, konta]);
  const zaplanowane = useMemo(() => nadchodzace(cykliczne, new Date(), horyzontNadchodzacych), [cykliczne, horyzontNadchodzacych]);
  const wkrotce = useMemo(() => nadchodzace(wykryjCykliczne(pln.filter((t) => !wybrane || t.kontoUid === wybrane), konta, new Date()), new Date(), horyzontNadchodzacych), [pln, wybrane, konta, horyzontNadchodzacych]);
  const analiza = useMemo(() => analizaMiesiecy(pln, konta, miesiac, new Date()), [pln, konta, miesiac]);
  const zmiany = useMemo(() => zmianyOkresow(pln, konta, miesiac, new Date()), [pln, konta, miesiac]);
  const rozstrzygniecia = useMemo(() => rozstrzygnij(pln, konta, kategorie, reguly), [pln, konta, kategorie, reguly]);
  const efektywneReguly = useMemo(() => [...reguly, ...rozstrzygniecia.reguly], [reguly, rozstrzygniecia]);
  const kategorieMiesiaca = useMemo(() => wydatkiWgKategorii(pln, konta, miesiac, kategorie, efektywneReguly), [pln, konta, miesiac, kategorie, efektywneReguly]);
  const grupyMiesiaca = useMemo(() => grupujWgGrup(kategorieMiesiaca, kategorie, ustawienia.grupy), [kategorieMiesiaca, kategorie, ustawienia.grupy]);
  const koperty = useMemo(() => polaczZBudzetami(kategorieMiesiaca, budzety, tempo, kategorie), [kategorieMiesiaca, budzety, tempo, kategorie]);
  const kapital = useMemo(() => liczKapital(transakcje, konta, miesiac, profilKapitalu), [transakcje, konta, miesiac, profilKapitalu]);
  const netWorth = useMemo(() => obliczNetWorth(konta, kredyt), [konta, kredyt]);
  const alokacja = useMemo(() => {
    const odsetki = kredyt.pozostalyKapital * (kredyt.oprocentowanieRoczne / 100 / 12);
    return obliczAlokacje(pln, konta, miesiac, Math.max(0, kredyt.rataMiesieczna - odsetki));
  }, [pln, konta, miesiac, kredyt]);
  const runway = useMemo(() => obliczRunway(saldo, alokacja.staleKwota, kredyt.rataMiesieczna), [saldo, alokacja.staleKwota, kredyt.rataMiesieczna]);
  const podatkiB2B = useMemo(() => obliczPodatkiB2B(alokacja.wplywy, profilB2B), [alokacja.wplywy, profilB2B]);
  const naDzis = useMemo(() => obliczNaDzis({ transakcje: pln, konta, miesiac, dzis: new Date(), celOszczedzania, cykliczne: zaplanowane }), [pln, konta, miesiac, celOszczedzania, zaplanowane]);
  return { pln, rozstrzygniecia, efektywneReguly, grupyMiesiaca, tempo, cykliczne, wkrotce, analiza, zmiany, kategorieMiesiaca, koperty, kapital, netWorth, alokacja, runway, podatkiB2B, naDzis, poprzedniPelny: analiza.miesiace[4] };
}
