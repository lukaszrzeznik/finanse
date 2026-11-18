-- Ręczne zgrywanie (przycisk Zgraj), daty z banku i stabilny identyfikator konta.
-- Po wgraniu: supabase/tests/audit.sql ma zwrócić 0 wierszy (nowe kolumny nie zmieniają uprawnień tabel).

-- Daty z banku: `data` to data księgowania; dodatkowo data transakcji (np. dzień płatności kartą) i data waluty. Godziny bank nie udostępnia.
alter table public.transakcje add column data_transakcji date;
alter table public.transakcje add column data_waluty date;

-- identification_hash: stały identyfikator rachunku między sesjami (uid konta zmienia się po ponownej zgodzie).
alter table public.konta add column identification_hash text;

-- Dziennik odczytów: cron (limit PSD2 4/dobę) i ręczne Zgraj (użytkownik obecny, osobne limity).
alter table public.bank_sync_log add column zrodlo text not null default 'cron' check (zrodlo in ('cron', 'reczny'));
