-- Historia sald: serwis na VPS zapisuje codzienne migawki sald kont (rola serwis_finanse), frontend tylko czyta.
-- Rola serwisu ma minimalne uprawnienia: odczyt danych aplikacji (do kopii zapasowej) i zapis wyłącznie do migawki_sald.
-- Hasła nie ma w repozytorium: właściciel ustawia je ręcznie po wgraniu migracji:
--   alter role serwis_finanse with login password '...';
-- Po wgraniu: supabase/tests/audit.sql ma zwrócić 0 wierszy.

create table public.migawki_sald (
  konto_uid text not null references public.konta (uid) on delete cascade,
  dzien     date not null,
  saldo     numeric(16, 2) not null,
  waluta    text not null check (char_length(waluta) = 3),
  zrodlo    text not null check (zrodlo in ('odczyt', 'odtworzone')),
  zapisano  timestamptz not null default now(),
  primary key (konto_uid, dzien)
);
create index migawki_sald_dzien on public.migawki_sald (dzien);

alter table public.migawki_sald enable row level security;
revoke all on public.migawki_sald from anon, authenticated;
grant select on public.migawki_sald to authenticated;
create policy migawki_odczyt on public.migawki_sald for select to authenticated
  using (exists (select 1 from public.dostep d where d.user_id = (select auth.uid())));

do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'serwis_finanse') then
    create role serwis_finanse nologin;
  end if;
end
$$;

grant usage on schema public to serwis_finanse;
grant select on public.konta, public.transakcje, public.pozycje_reczne, public.budzety_kategorii, public.ustawienia_aplikacji to serwis_finanse;
grant select, insert, update on public.migawki_sald to serwis_finanse;

create policy serwis_konta on public.konta for select to serwis_finanse using (true);
create policy serwis_transakcje on public.transakcje for select to serwis_finanse using (true);
create policy serwis_pozycje_reczne on public.pozycje_reczne for select to serwis_finanse using (true);
create policy serwis_budzety on public.budzety_kategorii for select to serwis_finanse using (true);
create policy serwis_ustawienia on public.ustawienia_aplikacji for select to serwis_finanse using (true);
create policy serwis_migawki on public.migawki_sald for all to serwis_finanse using (true) with check (true);
