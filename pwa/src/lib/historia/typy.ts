export type Migawka = { kontoUid: string; dzien: string; saldo: number; waluta: string; zrodlo: 'odczyt' | 'odtworzone' };
/** Suma sald kont w danym dniu; szacunek = przynajmniej część pochodzi z odtworzenia, nie z odczytu. */
export type PunktHistorii = { dzien: string; saldo: number; szacunek: boolean };
export type ZakresHistorii = 'miesiac' | 'kwartal' | 'pol' | 'rok' | 'wszystko';
