-- Miesięczne budżety na kategorie (limit na kategorię). Czytać i zmieniać może tylko użytkownik z tabeli `dostep`.
-- Po wgraniu: supabase/tests/audit.sql ma zwrócić 0 wierszy.

create table public.budzety_kategorii (
  kategoria        text primary key check (char_length(kategoria) between 1 and 60),
  limit_miesieczny numeric(14, 2) not null check (limit_miesieczny > 0),
  zmieniono        timestamptz not null default now()
);

alter table public.budzety_kategorii enable row level security;
revoke all on public.budzety_kategorii from anon, authenticated;
grant select, insert, update, delete on public.budzety_kategorii to authenticated;

create policy budzety_odczyt on public.budzety_kategorii for select to authenticated
  using (exists (select 1 from public.dostep d where d.user_id = (select auth.uid())));
create policy budzety_dodanie on public.budzety_kategorii for insert to authenticated
  with check (exists (select 1 from public.dostep d where d.user_id = (select auth.uid())));
create policy budzety_zmiana on public.budzety_kategorii for update to authenticated
  using (exists (select 1 from public.dostep d where d.user_id = (select auth.uid())))
  with check (exists (select 1 from public.dostep d where d.user_id = (select auth.uid())));
create policy budzety_usuniecie on public.budzety_kategorii for delete to authenticated
  using (exists (select 1 from public.dostep d where d.user_id = (select auth.uid())));
