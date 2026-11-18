import { dodajDni } from './dodajDni.ts';
import type { SaldoDnia, TransakcjaDoOdtworzenia } from './typy.ts';

const MAX_DNI = 3660;
const grosze = (x: number) => Math.round(x * 100);

/**
 * Salda na koniec każdego dnia wstecz od znanego salda: saldo(D) = saldo teraz − suma transakcji z dni po D (do dnia salda włącznie).
 * Zwraca dni od pierwszej transakcji do dnia salda, rosnąco. Transakcje po dniu salda są pomijane (saldo ich jeszcze nie uwzględnia).
 */
export function odtworzSalda(saldoTeraz: number, dzienSalda: string, transakcje: TransakcjaDoOdtworzenia[]): SaldoDnia[] {
  const sumy = new Map<string, number>();
  for (const t of transakcje) {
    if (t.data > dzienSalda || !Number.isFinite(t.kwota)) continue;
    sumy.set(t.data, (sumy.get(t.data) ?? 0) + grosze(t.kwota));
  }
  const pierwszy = [...sumy.keys()].sort()[0];
  if (pierwszy === undefined) return [{ dzien: dzienSalda, saldo: saldoTeraz }];
  const wynik: SaldoDnia[] = [];
  let saldo = grosze(saldoTeraz);
  let dzien = dzienSalda;
  for (let i = 0; i < MAX_DNI && dzien >= pierwszy; i++) {
    wynik.push({ dzien, saldo: saldo / 100 });
    saldo -= sumy.get(dzien) ?? 0;
    dzien = dodajDni(dzien, -1);
  }
  return wynik.reverse();
}
