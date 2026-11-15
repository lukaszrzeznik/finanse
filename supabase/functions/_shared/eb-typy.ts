export type Konto = { uid: string; ibanKoniec: string | null; nazwa: string | null; waluta: string | null };
export type Sesja = { id: string; bank: string; kraj: string; wazneDo: string; konta: Konto[] };
export type Saldo = { kwota: number; waluta: string; typ: string; data: string | null };
export type Transakcja = {
  klucz: string | null;
  data: string;
  kwota: number;
  waluta: string;
  kontrahent: string | null;
  opis: string | null;
  status: string;
};
export type StronaTransakcji = { transakcje: Transakcja[]; dalej: string | null };
