-- Ping przeciw wstrzymywaniu projektu (plan Free wstrzymuje bazę po kilku dniach bez aktywności).
-- Woła ją raz dziennie GitHub Actions kluczem publishable, bez logowania (workflow jest w repo
-- lukaszrzeznik/rozliczenia-kb, .github/workflows/ping.yml; patrz docs/PRZEKAZANIE.md).
-- Funkcja nic nie czyta i nic nie zmienia: zwraca stałą 1. To JEDYNY świadomy wyjątek od zasady
-- „anon nie wykonuje żadnych funkcji”; supabase/tests/audit.sql pomija wyłącznie sygnaturę public.ping() bez SECURITY DEFINER.
-- Na projekcie „finanse” funkcja została wgrana wcześniej ręcznie; create or replace sprawia, że ta migracja przejdzie ponownie.
-- Wycofanie: drop function public.ping();  (potem: notify pgrst, 'reload schema')

create or replace function public.ping() returns integer
language sql stable security invoker set search_path = ''
as $$ select 1 $$;

revoke all on function public.ping() from public;
grant execute on function public.ping() to anon, authenticated;

notify pgrst, 'reload schema';
