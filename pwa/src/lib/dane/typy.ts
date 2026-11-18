import type { Budzet } from '../budzety/typy.ts';
import type { NowaPozycja } from '../gotowka/typy.ts';
import type { Migawka } from '../historia/typy.ts';
import type { IdKategorii } from '../kategorie/typy.ts';

export type Konto = { uid: string; nazwa: string; ibanKoniec: string; waluta: string; saldo: number; saldoData: string | null };
export type Transakcja = { kategoriaId?: string; id: string; kontoUid: string; data: string; kwota: number; kontrahent: string; opis: string; status: string };
/** Źródło danych: konta bankowe, wszystkie transakcje (bank + ręczne), zapis pozycji ręcznych i budżety kategorii. */
export type Zrodlo = {
  konta(): Promise<Konto[]>;
  transakcje(): Promise<Transakcja[]>;
  dodaj(p: NowaPozycja): Promise<Transakcja>;
  usun(id: string): Promise<void>;
  budzety(): Promise<Budzet[]>;
  /** Historia sald z serwisu na VPS; gdy tabeli nie ma albo serwis jeszcze nic nie zapisał, pusta lista (to nie jest błąd aplikacji). */
  migawki(): Promise<Migawka[]>;
  /** limit = null usuwa budżet kategorii. */
  ustawBudzet(kategoria: IdKategorii, limit: number | null): Promise<void>;
};
