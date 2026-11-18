import { dzienWarszawski } from './dzienWarszawski.ts';
import type { Baza } from './typy.ts';

/** Zapisuje dzisiejsze salda kont jako prawdziwe odczyty. Odczyt zawsze wygrywa z odtworzeniem; ponowne uruchomienie tego samego dnia tylko odświeża wartość. */
export async function migawkaDzis(baza: Baza, teraz: Date): Promise<number> {
  const wynik = await baza.query(
    `insert into public.migawki_sald (konto_uid, dzien, saldo, waluta, zrodlo)
     select uid, $1::date, saldo, upper(waluta), 'odczyt' from public.konta
     where saldo is not null and waluta ~ '^[A-Za-z]{3}$'
     on conflict (konto_uid, dzien) do update set saldo = excluded.saldo, waluta = excluded.waluta, zrodlo = 'odczyt', zapisano = now()`,
    [dzienWarszawski(teraz)],
  );
  return wynik.rowCount ?? 0;
}
