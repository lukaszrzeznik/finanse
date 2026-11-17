/** Suma odsetek przy stałej racie przez zadaną liczbę miesięcy (stopa miesięczna r jako ułamek, np. 0,00617). */
export function odsetkiHarmonogramu(saldoStart: number, r: number, rata: number, miesiace: number): number {
  let saldo = saldoStart;
  let suma = 0;
  for (let m = 0; m < miesiace && saldo > 0.01; m++) {
    const odsetki = saldo * r;
    suma += odsetki;
    saldo -= Math.min(saldo, Math.max(0, rata - odsetki));
  }
  return suma;
}
