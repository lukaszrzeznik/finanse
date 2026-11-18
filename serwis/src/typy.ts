export type Waluta = string;

/** Saldo konta na koniec dnia (RRRR-MM-DD). */
export type SaldoDnia = { dzien: string; saldo: number };

export type KontoDoMigawki = { uid: string; waluta: Waluta; saldo: number; dzienSalda: string };

export type TransakcjaDoOdtworzenia = { data: string; kwota: number };

export type Konfiguracja = {
  adresBazy: string;
  /** Plik z certyfikatem CA bazy (opcjonalny; bez niego obowiązuje domyślne zaufanie systemu). */
  plikCa: string | null;
  klucz: Buffer;
  katalogKopii: string;
  ileKopii: number;
  godzinaMigawki: { godzina: number; minuta: number };
  godzinaKopii: { godzina: number; minuta: number };
};

/** Wąski interfejs bazy: spełnia go pg.Pool, a w testach adapter na pglite. */
export type Baza = {
  query<T extends object>(tekst: string, parametry?: unknown[]): Promise<{ rows: T[]; rowCount: number | null }>;
};
