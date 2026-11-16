/** Arytmetyczny scenariusz: brak założeń o stopie zwrotu, inflacji lub zmianie dochodu. */
export function symulujKapital(poczatkowy: number, wplywy: number, koszty: number, zakup: number, miesiace: number): number {
 return Math.round((poczatkowy + (wplywy-koszty)*miesiace-zakup)*100)/100;
}
