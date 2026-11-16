-- Odczyt danych przez frontend: tylko zalogowani użytkownicy z listy `dostep`. Zapis nadal wyłącznie service_role.
-- Dodanie osoby (SQL Editor): insert into public.dostep (user_id) select id from auth.users where email = 'adres@...';

create table public.dostep (user_id uuid primary key references auth.users (id) on delete cascade);
alter table public.dostep enable row level security;
revoke all on public.dostep from anon, authenticated;
grant select on public.dostep to authenticated;
create policy dostep_wlasny on public.dostep for select to authenticated using (user_id = (select auth.uid()));

grant select on public.konta, public.transakcje to authenticated;
create policy konta_odczyt on public.konta for select to authenticated
  using (exists (select 1 from public.dostep d where d.user_id = (select auth.uid())));
create policy transakcje_odczyt on public.transakcje for select to authenticated
  using (exists (select 1 from public.dostep d where d.user_id = (select auth.uid())));
