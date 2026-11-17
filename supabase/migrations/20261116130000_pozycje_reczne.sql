-- Ręczne pozycje (gotówka) wpisywane z aplikacji. Czytać, dodawać i usuwać może tylko użytkownik z tabeli `dostep`.
-- Brak UPDATE (poprawka = usuń i dodaj). Po wgraniu: supabase/tests/audit.sql ma zwrócić 0 wierszy.

create table public.pozycje_reczne (
  id         uuid primary key default gen_random_uuid(),
  data       date not null,
  kwota      numeric(14, 2) not null check (kwota <> 0),
  kontrahent text check (char_length(kontrahent) <= 120),
  opis       text check (char_length(opis) <= 300),
  autor      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  utworzono  timestamptz not null default now()
);
create index pozycje_reczne_data on public.pozycje_reczne (data desc);

alter table public.pozycje_reczne enable row level security;
revoke all on public.pozycje_reczne from anon, authenticated;
grant select, insert, delete on public.pozycje_reczne to authenticated;

create policy pozycje_reczne_odczyt on public.pozycje_reczne for select to authenticated
  using (exists (select 1 from public.dostep d where d.user_id = (select auth.uid())));
create policy pozycje_reczne_dodanie on public.pozycje_reczne for insert to authenticated
  with check (autor = (select auth.uid()) and exists (select 1 from public.dostep d where d.user_id = (select auth.uid())));
create policy pozycje_reczne_usuniecie on public.pozycje_reczne for delete to authenticated
  using (exists (select 1 from public.dostep d where d.user_id = (select auth.uid())));
