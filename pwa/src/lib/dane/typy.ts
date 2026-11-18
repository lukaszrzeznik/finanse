import type { Budzet } from '../budzety/typy.ts';
import type { NowaPozycja } from '../gotowka/typy.ts';
import type { StanSynchronizacji } from '../synchronizacja/typy.ts';
import type { Migawka } from '../historia/typy.ts';
import type { IdKategorii } from '../kategorie/typy.ts';

export type Konto = { uid: string; nazwa: string; ibanKoniec: string; waluta: string; saldo: number; saldoData: string | null };
/** `data` to data księgowania w banku; `dataTransakcji` (np. dzień płatności kartą) i `dataWaluty` bank podaje tylko dla części operacji. Godzin bank nie udostępnia. */
export type Transakcja = { kategoriaId?: string; id: string; kontoUid: string; data: string; dataTransakcji?: string; dataWaluty?: string; mcc?: string; kwota: number; kontrahent: string; opis: string; status: string };
/** Wynik ręcznego zgrania z banku (przycisk Zgraj): liczba nowych transakcji albo opis błędu po polsku. */
export type WynikZgrania = { ok: true; nowe: number } | { ok: false; blad: string };
/** Źródło danych: konta bankowe, wszystkie transakcje (bank + ręczne), zapis pozycji ręcznych i budżety kategorii. */
export type Zrodlo = {
  konta(): Promise<Konto[]>;
  transakcje(): Promise<Transakcja[]>;
  dodaj(p: NowaPozycja): Promise<Transakcja>;
  usun(id: string): Promise<void>;
  budzety(): Promise<Budzet[]>;
  /** Historia sald z serwisu na VPS; gdy tabeli nie ma albo serwis jeszcze nic nie zapisał, pusta lista (to nie jest błąd aplikacji). */
  migawki(): Promise<Migawka[]>;
  /** Ręczne zgranie sald i transakcji z banku (użytkownik obecny, poza limitem odczytów w tle). */
  zgraj(): Promise<WynikZgrania>;
  /** Stan synchronizacji z banku; null, gdy funkcji bazy nie ma albo użytkownik nie ma dostępu (to nie jest błąd aplikacji). */
  stanSynchronizacji(): Promise<StanSynchronizacji | null>;
  /** limit = null usuwa budżet kategorii. */
  ustawBudzet(kategoria: IdKategorii, limit: number | null): Promise<void>;
};
