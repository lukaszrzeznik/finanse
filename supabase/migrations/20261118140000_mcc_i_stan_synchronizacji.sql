-- Kod MCC sprzedawcy z płatności kartą (jeśli bank go przekazuje) oraz bezpieczny odczyt stanu synchronizacji dla aplikacji.
-- Po wgraniu: supabase/tests/audit.sql ma zwrócić 0 wierszy.

-- MCC (ISO 18245): czterocyfrowy kod rodzaju działalności sprzedawcy. Pusty, gdy bank go nie podaje (przelewy, BLIK, część kart).
alter table public.transakcje add column mcc text check (mcc ~ '^[0-9]{4}$');

-- Stan synchronizacji dla zalogowanego użytkownika z listy `dostep`: tylko daty i statusy, żadnych sekretów.
-- Tabele bank_sync_log i bank_sesje pozostają niedostępne dla `authenticated`; funkcja czyta je jako właściciel i sama sprawdza dostęp.
create or replace function public.stan_synchronizacji()
returns table (ostatni_odczyt timestamptz, ostatni_wynik text, zgoda_do timestamptz)
language sql stable security definer set search_path = public, pg_temp as $$
  select
    (select max(czas) from public.bank_sync_log where wynik = 'ok'),
    (select wynik from public.bank_sync_log order by czas desc limit 1),
    (select max(wazna_do) from public.bank_sesje where status = 'aktywna')
  where exists (select 1 from public.dostep where user_id = auth.uid());
$$;
revoke all on function public.stan_synchronizacji() from public, anon;
grant execute on function public.stan_synchronizacji() to authenticated;
