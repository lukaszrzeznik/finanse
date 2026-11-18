/** Stan synchronizacji z banku (funkcja bazy `stan_synchronizacji`): ostatni udany odczyt, wynik ostatniej próby i ważność zgody bankowej. */
export type StanSynchronizacji = { ostatniOdczyt: string | null; ostatniWynik: string | null; zgodaDo: string | null };
export type PoziomStanu = 'ok' | 'uwaga' | 'blad';
export type OpisStanu = { tekst: string; ostrzezenie: string | null; poziom: PoziomStanu };
