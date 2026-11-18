export type Konto = { uid: string; ibanKoniec: string | null; nazwa: string | null; waluta: string | null; identificationHash: string | null };
/** Nagłówki użytkownika obecnego przy żądaniu (Psu-Ip-Address, Psu-User-Agent): bank traktuje je jako odczyt z udziałem człowieka, bez limitu odczytów w tle. */
export type NaglowkiPsu = { ip: string | null; userAgent: string | null };
export type Sesja = { id: string; bank: string; kraj: string; wazneDo: string; konta: Konto[] };
export type Saldo = { kwota: number; waluta: string; typ: string; data: string | null };
export type Transakcja = {
  klucz: string | null;
  /** Data księgowania (a gdy jej brak: waluty, potem transakcji). */
  data: string;
  dataTransakcji: string | null;
  dataWaluty: string | null;
  /** Kod MCC sprzedawcy (4 cyfry) z płatności kartą; null, gdy bank go nie podaje. */
  mcc: string | null;
  kwota: number;
  waluta: string;
  kontrahent: string | null;
  opis: string | null;
  status: string;
};
export type StronaTransakcji = { transakcje: Transakcja[]; dalej: string | null };
