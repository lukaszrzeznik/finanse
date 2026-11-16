export type RodzajFiltra = '' | 'wydatki' | 'wplywy' | 'transfery';
export type FiltryTransakcji = { szukaj: string; rodzaj: RodzajFiltra; konto: string; kategoria: string };
