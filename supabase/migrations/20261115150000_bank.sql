-- Połączenie z bankiem przez Enable Banking (PSD2). Dostęp WYŁĄCZNIE przez funkcje Edge (rola service_role).
-- Tabele mają włączone RLS bez żadnych polityk: anon i authenticated nie widzą nic.
-- Po wgraniu: supabase/tests/audit.sql ma zwrócić 0 wierszy.

create table public.bank_autoryzacje (
  state      uuid primary key default gen_random_uuid(),
  utworzono  timestamptz not null default now(),
  wazne_do   timestamptz not null default now() + interval '15 minutes',
  uzyte      boolean not null default false
);

create table public.bank_sesje (
  id         text primary key,
  bank       text not null,
  kraj       text not null,
  wazna_do   timestamptz not null,
  status     text not null default 'aktywna' check (status in ('aktywna', 'zastapiona')),
  utworzono  timestamptz not null default now()
);

create table public.konta (
  uid           text primary key,
  sesja_id      text not null references public.bank_sesje (id) on delete restrict,
  iban_koniec   text,
  nazwa         text,
  waluta        text,
  saldo         numeric(14, 2),
  saldo_typ     text,
  saldo_data    timestamptz,
  zaktualizowano timestamptz not null default now()
);

create table public.transakcje (
  id         uuid primary key default gen_random_uuid(),
  konto_uid  text not null references public.konta (uid) on delete restrict,
  klucz      text not null,
  data       date not null,
  kwota      numeric(14, 2) not null,
  waluta     text not null,
  kontrahent text,
  opis       text,
  status     text not null,
  utworzono  timestamptz not null default now(),
  unique (konto_uid, klucz)
);
create index transakcje_konto_data on public.transakcje (konto_uid, data desc);

create table public.bank_sync_log (
  id    bigint generated always as identity primary key,
  czas  timestamptz not null default now(),
  wynik text not null check (wynik in ('start', 'ok', 'blad'))
);

alter table public.bank_autoryzacje enable row level security;
alter table public.bank_sesje       enable row level security;
alter table public.konta            enable row level security;
alter table public.transakcje       enable row level security;
alter table public.bank_sync_log    enable row level security;

revoke all on public.bank_autoryzacje, public.bank_sesje, public.konta, public.transakcje, public.bank_sync_log from anon, authenticated;
