-- Harmonogram synchronizacji z bankiem: 3 razy na dobę (06:00, 13:00, 20:00 UTC).
-- Token administratora NIE jest w repo: leży w Vault pod nazwą 'admin_token_sync' (wgrywany ręcznie, patrz sekcja "Harmonogram" w docs/PRZEKAZANIE.md).
-- Rotacja ADMIN_TOKEN = zmiana w dwóch miejscach: sekret funkcji Edge i ten sekret w Vault.
-- Limit PSD2 (4 odczyty na dobę) i odstęp 6 h pilnuje sama funkcja bank-sync; odmowa z jej strony nie psuje crona.
-- Po wgraniu: supabase/tests/audit.sql ma zwrócić 0 wierszy.

create extension if not exists pg_cron;
create extension if not exists pg_net;

create or replace function public.uruchom_bank_sync()
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  token text;
  zadanie bigint;
begin
  select decrypted_secret into token from vault.decrypted_secrets where name = 'admin_token_sync';
  if token is null then
    raise exception 'Brak sekretu admin_token_sync w Vault';
  end if;
  select net.http_post(
    url := 'https://uhvgqxyclqqggoiilzea.supabase.co/functions/v1/bank-sync',
    headers := jsonb_build_object('x-admin-token', token, 'content-type', 'application/json'),
    body := '{}'::jsonb,
    timeout_milliseconds := 120000
  ) into zadanie;
  return zadanie;
end;
$$;

revoke all on function public.uruchom_bank_sync() from public, anon, authenticated;

select cron.schedule('bank-sync-rano', '0 6 * * *', $job$select public.uruchom_bank_sync()$job$);
select cron.schedule('bank-sync-poludnie', '0 13 * * *', $job$select public.uruchom_bank_sync()$job$);
select cron.schedule('bank-sync-wieczor', '0 20 * * *', $job$select public.uruchom_bank_sync()$job$);
