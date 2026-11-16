import { obliczRate } from './obliczRate.ts';
import type { OpcjeNadplaty, ParametryKredytu, WynikSymulacji } from './typy.ts';

function sformatujCzas(miesiace: number): string {
  if (miesiace <= 0) return '0 mies.';
  const lata = Math.floor(miesiace / 12);
  const reszta = miesiace % 12;
  if (lata === 0) return `${reszta} mies.`;
  if (reszta === 0) return `${lata} ${lata === 1 ? 'rok' : lata < 5 ? 'lata' : 'lat'}`;
  return `${lata} ${lata === 1 ? 'rok' : lata < 5 ? 'lata' : 'lat'} i ${reszta} mies.`;
}

export function symulujNadplate(kredyt: ParametryKredytu, opcje: OpcjeNadplaty): WynikSymulacji {
  const { pozostalyKapital, oprocentowanieRoczne, pozostaloMiesiecy, rataMiesieczna } = kredyt;
  const r = (oprocentowanieRoczne / 100) / 12;

  // 1. Pierwsza rata: podział na kapitał i odsetki
  const odsetkiPierwszej = Math.round(pozostalyKapital * r * 100) / 100;
  const kapitalPierwszej = Math.max(0, Math.round((rataMiesieczna - odsetkiPierwszej) * 100) / 100);

  // 2. Całkowity koszt odsetek bez nadpłat
  let saldoBazowe = pozostalyKapital;
  let sumaOdsetekBazowych = 0;
  for (let m = 0; m < pozostaloMiesiecy && saldoBazowe > 0.01; m++) {
    const ods = saldoBazowe * r;
    sumaOdsetekBazowych += ods;
    const kap = Math.min(saldoBazowe, rataMiesieczna - ods);
    saldoBazowe -= kap;
  }

  // 3. Symulacja z nadpłatami
  let saldo = pozostalyKapital;
  let sumaOdsetekNadplata = 0;
  let miesiaceDoKonca = 0;
  let nowaRata = rataMiesieczna;

  if (opcje.strategia === 'skrocenie_okresu') {
    while (saldo > 0.01 && miesiaceDoKonca < pozostaloMiesiecy + 120) {
      miesiaceDoKonca++;
      const ods = saldo * r;
      sumaOdsetekNadplata += ods;

      const ekstra = (miesiaceDoKonca === 1 ? opcje.jednorazowo : 0) + opcje.miesiecznie;
      const wplata = rataMiesieczna + ekstra;
      const czescKapitalowa = Math.min(saldo, wplata - ods);
      saldo -= czescKapitalowa;
    }
  } else {
    // Obniżenie raty przy zachowaniu okresu
    miesiaceDoKonca = pozostaloMiesiecy;
    let pozostalo = pozostaloMiesiecy;

    for (let m = 0; m < pozostaloMiesiecy && saldo > 0.01; m++) {
      const ekstra = (m === 0 ? opcje.jednorazowo : 0) + opcje.miesiecznie;
      saldo = Math.max(0, saldo - ekstra);
      if (saldo <= 0.01) {
        miesiaceDoKonca = m + 1;
        break;
      }
      nowaRata = obliczRate(saldo, oprocentowanieRoczne, pozostalo);
      const ods = saldo * r;
      sumaOdsetekNadplata += ods;
      const kap = Math.min(saldo, Math.max(0, nowaRata - ods));
      saldo -= kap;
      pozostalo--;
    }
  }

  const zaoszczedzoneOdsetki = Math.max(0, Math.round((sumaOdsetekBazowych - sumaOdsetekNadplata) * 100) / 100);
  const zaoszczedzoneMiesiace = Math.max(0, pozostaloMiesiecy - miesiaceDoKonca);

  return {
    odsetkiBezNadplat: Math.round(sumaOdsetekBazowych),
    odsetkiZNadplatami: Math.round(sumaOdsetekNadplata),
    zaoszczedzoneOdsetki,
    zaoszczedzoneMiesiace,
    zaoszczedzonyCzasTekst: sformatujCzas(zaoszczedzoneMiesiace),
    nowyOkresMiesiecy: miesiaceDoKonca,
    nowaRata: Math.round(nowaRata),
    kapitalPierwszejRaty: kapitalPierwszej,
    odsetkiPierwszejRaty: odsetkiPierwszej,
  };
}
