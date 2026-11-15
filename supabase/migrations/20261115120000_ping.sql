-- Ping przeciw wstrzymywaniu projektu (plan Free wstrzymuje bazę po kilku dniach bez aktywności).
-- Woła ją raz dziennie GitHub Actions (.github/workflows/ping.yml) kluczem publishable, bez logowania.
-- Funkcja nic nie czyta i nic nie zmienia: zwraca stałą 1. To JEDYNY świadomy wyjątek od zasady
-- „anon nie wykonuje żadnych funkcji”; audit.sql pomija wyłącznie sygnaturę public.ping() bez SECURITY DEFINER.
-- Ta sama funkcja jest wgrana ręcznie na drugi projekt Supabase („finanse”, ref uhvgqxyclqqggoiilzea).
-- Wycofanie: drop function public.ping();  (po wgraniu: notify pgrst, 'reload schema')

create function public.ping() returns integer
language sql stable security invoker set search_path = ''
as $$ select 1 $$;

revoke all on function public.ping() from public;
grant execute on function public.ping() to anon, authenticated;

notify pgrst, 'reload schema';
