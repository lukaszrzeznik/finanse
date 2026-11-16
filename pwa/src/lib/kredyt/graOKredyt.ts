import { symulujNadplate } from './symulujNadplate.ts';
import type { OpcjeNadplaty, ParametryKredytu } from './typy.ts';

export type KamienMilowy = {
  id: string;
  nazwa: string;
  opis: string;
  osiagniety: boolean;
  procentPostepu: number;
  brakujacaKwota: number;
};

export type StanGryKredytu = {
  /** Całkowite odsetki, które bank chciałby zarobić bez Twoich nadpłat (PLN). */
  odsetkiBankuBazowe: number;
  /** Ile czystych odsetek odbierasz bankowi dzięki nadpłatom (PLN). */
  odebraneOdsetki: number;
  /** Procent odebranych odsetek (np. 45%). */
  procentOdebranychOdsetek: number;
  /** Oficjalna data końca kredytu w banku (np. "Kwiecień 2049"). */
  dataBazowaKonca: string;
  /** Twoja przyspieszona data wolności finansowej (np. "Październik 2030"). */
  dataWolnosci: string;
  /** O ile lat i miesięcy szybciej będziesz wolny od długu. */
  zaoszczedzonyCzasTekst: string;
  /** Lista kamieni milowych w drodze do spłaty mieszkania. */
  kamienieMilowe: KamienMilowy[];
};

function dodajMiesiaceDoDaty(dataStart: Date, miesiace: number): string {
  const d = new Date(dataStart);
  d.setMonth(d.getMonth() + miesiace);
  return d.toLocaleDateString('pl-PL', { month: 'long', year: 'numeric' });
}

export function obliczStanGryKredytu(
  kredyt: ParametryKredytu,
  opcje: OpcjeNadplaty,
  dataDzis = new Date(),
): StanGryKredytu {
  const wynik = symulujNadplate(kredyt, opcje);

  const odebraneOdsetki = wynik.zaoszczedzoneOdsetki;
  const procentOdebranychOdsetek =
    wynik.odsetkiBezNadplat > 0
      ? Math.min(100, Math.round((odebraneOdsetki / wynik.odsetkiBezNadplat) * 100))
      : 0;

  const dataBazowaKonca = dodajMiesiaceDoDaty(dataDzis, kredyt.pozostaloMiesiecy);
  const dataWolnosci = dodajMiesiaceDoDaty(dataDzis, wynik.nowyOkresMiesiecy);

  const { pozostalyKapital, wartoscNieruchomosci } = kredyt;

  // Kamienie milowe:
  // 1. LTV < 80% (Wkład własny min 20%)
  const progLtv80 = wartoscNieruchomosci * 0.8;
  const brakLtv80 = Math.max(0, pozostalyKapital - progLtv80);
  const postepLtv80 = Math.min(100, Math.round(((wartoscNieruchomosci - pozostalyKapital) / (wartoscNieruchomosci * 0.2)) * 100));

  // 2. Mieszkanie w 50% Twoje (LTV < 50%)
  const progLtv50 = wartoscNieruchomosci * 0.5;
  const brakLtv50 = Math.max(0, pozostalyKapital - progLtv50);
  const splaconyKapital = Math.max(0, wartoscNieruchomosci - pozostalyKapital);
  const postepLtv50 = Math.min(100, Math.round((splaconyKapital / progLtv50) * 100));

  // 3. Dług poniżej 400k
  const brak400k = Math.max(0, pozostalyKapital - 400000);
  const postep400k = Math.min(100, Math.round(((kredyt.kwotaPoczatkowa - pozostalyKapital) / (kredyt.kwotaPoczatkowa - 400000)) * 100));

  // 4. Dług poniżej 200k
  const brak200k = Math.max(0, pozostalyKapital - 200000);
  const postep200k = Math.min(100, Math.round(((kredyt.kwotaPoczatkowa - pozostalyKapital) / (kredyt.kwotaPoczatkowa - 200000)) * 100));

  // 5. Całkowita wolność (0 zł długu)
  const postepTotal = Math.min(100, Math.round(((kredyt.kwotaPoczatkowa - pozostalyKapital) / kredyt.kwotaPoczatkowa) * 100));

  const kamienieMilowe: KamienMilowy[] = [
    {
      id: 'ltv-80',
      nazwa: 'Bezpieczny LTV poniżej 80%',
      opis: 'Zejście poniżej progu 80% LTV i likwidacja dodatkowych ryzyk banku',
      osiagniety: pozostalyKapital <= progLtv80,
      procentPostepu: pozostalyKapital <= progLtv80 ? 100 : postepLtv80,
      brakujacaKwota: brakLtv80,
    },
    {
      id: 'ltv-50',
      nazwa: 'Mieszkanie w 50% Twoje',
      opis: 'Większość wartości nieruchomości należy bezspornie do Ciebie',
      osiagniety: pozostalyKapital <= progLtv50,
      procentPostepu: pozostalyKapital <= progLtv50 ? 100 : Math.max(0, postepLtv50),
      brakujacaKwota: brakLtv50,
    },
    {
      id: 'dlug-400k',
      nazwa: 'Dług poniżej 400 000 zł',
      opis: 'Przełamanie bariery 400 tys. zł zadłużenia',
      osiagniety: pozostalyKapital <= 400000,
      procentPostepu: pozostalyKapital <= 400000 ? 100 : Math.max(0, postep400k),
      brakujacaKwota: brak400k,
    },
    {
      id: 'dlug-200k',
      nazwa: 'Ostatnia prosta: dług poniżej 200k',
      opis: 'Poziom, przy którym odsetki bankowe przestają mieć znaczenie',
      osiagniety: pozostalyKapital <= 200000,
      procentPostepu: pozostalyKapital <= 200000 ? 100 : Math.max(0, postep200k),
      brakujacaKwota: brak200k,
    },
    {
      id: 'dlug-zero',
      nazwa: '100% Wolności (Dług = 0 zł)',
      opis: 'Mieszkanie spłacone w całości, hipoteka wyczyszczona',
      osiagniety: pozostalyKapital <= 0,
      procentPostepu: Math.max(0, postepTotal),
      brakujacaKwota: pozostalyKapital,
    },
  ];

  return {
    odsetkiBankuBazowe: wynik.odsetkiBezNadplat,
    odebraneOdsetki,
    procentOdebranychOdsetek,
    dataBazowaKonca,
    dataWolnosci,
    zaoszczedzonyCzasTekst: wynik.zaoszczedzonyCzasTekst,
    kamienieMilowe,
  };
}
