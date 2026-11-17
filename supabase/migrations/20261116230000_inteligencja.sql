-- Ustawienia użytkownika i atomowy limit AI. Żadne klucze API nie trafiają do tabel.
create table public.ustawienia_aplikacji (
 user_id uuid primary key references auth.users(id) on delete cascade,
 payload jsonb not null check(jsonb_typeof(payload)='object' and octet_length(payload::text)<=250000),
 revision bigint not null default 1 check(revision>0),
 zmieniono timestamptz not null default now()
);
alter table public.ustawienia_aplikacji enable row level security;
revoke all on public.ustawienia_aplikacji from anon,authenticated;
grant select on public.ustawienia_aplikacji to authenticated;
create policy ustawienia_wlasne on public.ustawienia_aplikacji for select to authenticated using(user_id=(select auth.uid()) and exists(select 1 from public.dostep d where d.user_id=(select auth.uid())));

create function public.zapisz_ustawienia(p_payload jsonb,p_revision bigint) returns bigint language plpgsql security definer set search_path='' as $$
declare v_uid uuid:=auth.uid(); v_revision bigint;
begin
 if v_uid is null or not exists(select 1 from public.dostep where user_id=v_uid) then raise exception 'Brak dostępu' using errcode='42501'; end if;
 if jsonb_typeof(p_payload)<>'object' or octet_length(p_payload::text)>250000 or p_revision<0 then raise exception 'Niepoprawne ustawienia'; end if;
 if p_revision=0 then
  insert into public.ustawienia_aplikacji(user_id,payload) values(v_uid,p_payload) on conflict do nothing returning revision into v_revision;
 else
  update public.ustawienia_aplikacji set payload=p_payload,revision=revision+1,zmieniono=now() where user_id=v_uid and revision=p_revision returning revision into v_revision;
 end if;
 return v_revision;
end;$$;
revoke all on function public.zapisz_ustawienia(jsonb,bigint) from public,anon;
grant execute on function public.zapisz_ustawienia(jsonb,bigint) to authenticated;

create table public.limit_ai (
 user_id uuid not null references auth.users(id) on delete cascade,
 dzien date not null default ((now() at time zone 'Europe/Warsaw')::date),
 licznik integer not null default 0 check(licznik between 0 and 30),
 ostatnie timestamptz not null default now(),
 primary key(user_id,dzien)
);
alter table public.limit_ai enable row level security;
revoke all on public.limit_ai from anon,authenticated;
grant select on public.limit_ai to authenticated;
create policy limit_ai_wlasny on public.limit_ai for select to authenticated using(user_id=(select auth.uid()) and exists(select 1 from public.dostep d where d.user_id=(select auth.uid())));

create function public.rezerwuj_ai(p_limit integer) returns boolean language plpgsql security definer set search_path='' as $$
declare v_uid uuid:=auth.uid(); v_limit integer:=least(30,greatest(1,coalesce(p_limit,10))); v_licznik integer;
begin
 if v_uid is null or not exists(select 1 from public.dostep where user_id=v_uid) then raise exception 'Brak dostępu' using errcode='42501'; end if;
 insert into public.limit_ai(user_id,dzien,licznik,ostatnie) values(v_uid,(now() at time zone 'Europe/Warsaw')::date,1,now())
 on conflict(user_id,dzien) do update set licznik=public.limit_ai.licznik+1,ostatnie=now()
 where public.limit_ai.licznik<v_limit and public.limit_ai.ostatnie<now()-interval '3 seconds'
 returning licznik into v_licznik;
 return v_licznik is not null;
end;$$;
revoke all on function public.rezerwuj_ai(integer) from public,anon;
grant execute on function public.rezerwuj_ai(integer) to authenticated;
