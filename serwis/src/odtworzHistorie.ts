import { dzienWarszawski } from './dzienWarszawski.ts';
import { odtworzSalda } from './odtworzSalda.ts';
import type { Baza, KontoDoMigawki, TransakcjaDoOdtworzenia } from './typy.ts';

type WierszKonta = { uid: string; waluta: string; saldo: string; saldo_data: Date };
type WierszTransakcji = { data: string; kwota: string };

/**
 * Odtwarza historię sald wstecz z zaksięgowanych transakcji. Zapisuje tylko jako 'odtworzone' i nigdy nie nadpisuje prawdziwego odczytu.
 * Zwraca liczbę zapisanych dni.
 */
export async function odtworzHistorie(baza: Baza): Promise<number> {
  const konta = await baza.query<WierszKonta>(
    `select uid, upper(waluta) as waluta, saldo::text, coalesce(saldo_data, zaktualizowano) as saldo_data from public.konta
     where saldo is not null and waluta ~ '^[A-Za-z]{3}$'`,
  );
  let zapisane = 0;
  for (const k of konta.rows) {
    const konto: KontoDoMigawki = { uid: k.uid, waluta: k.waluta, saldo: Number(k.saldo), dzienSalda: dzienWarszawski(k.saldo_data) };
    const t = await baza.query<WierszTransakcji>(
      `select to_char(data, 'YYYY-MM-DD') as data, kwota::text from public.transakcje where konto_uid = $1 and status = 'BOOK'`,
      [konto.uid],
    );
    const transakcje: TransakcjaDoOdtworzenia[] = t.rows.map((w) => ({ data: w.data, kwota: Number(w.kwota) }));
    const salda = odtworzSalda(konto.saldo, konto.dzienSalda, transakcje);
    const r = await baza.query(
      `insert into public.migawki_sald (konto_uid, dzien, saldo, waluta, zrodlo)
       select $1, d, s, $4, 'odtworzone' from unnest($2::date[], $3::numeric[]) as x(d, s)
       on conflict (konto_uid, dzien) do update set saldo = excluded.saldo, zapisano = now()
       where public.migawki_sald.zrodlo = 'odtworzone'`,
      [konto.uid, salda.map((s) => s.dzien), salda.map((s) => s.saldo), konto.waluta],
    );
    zapisane += r.rowCount ?? 0;
  }
  return zapisane;
}
