-- Audyt uprawnień (oczekiwane 0 wierszy). Uruchom po każdej migracji.
select 'tabela lub widok dostępny dla anon/authenticated' as problem, c.oid::regclass::text as obiekt
from pg_class c join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relkind in ('r', 'v', 'm', 'p')
  and (has_table_privilege('anon', c.oid, 'select') or has_table_privilege('anon', c.oid, 'insert') or has_table_privilege('anon', c.oid, 'update') or has_table_privilege('anon', c.oid, 'delete')
    or (has_table_privilege('authenticated', c.oid, 'update') and c.relname <> 'budzety_kategorii')
    or ((has_table_privilege('authenticated', c.oid, 'insert') or has_table_privilege('authenticated', c.oid, 'delete')) and c.relname not in ('pozycje_reczne', 'budzety_kategorii'))
    or (has_table_privilege('authenticated', c.oid, 'select') and c.relname not in ('dostep', 'konta', 'transakcje', 'pozycje_reczne', 'budzety_kategorii', 'ustawienia_aplikacji', 'limit_ai', 'migawki_sald')))
union all
select 'tabela bez RLS', c.oid::regclass::text
from pg_class c join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relkind in ('r', 'p') and not c.relrowsecurity
union all
select 'serwis_finanse ma za duże uprawnienia', c.oid::regclass::text
from pg_class c join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relkind in ('r', 'v', 'm', 'p') and exists (select 1 from pg_roles where rolname = 'serwis_finanse')
  and (has_table_privilege('serwis_finanse', c.oid, 'delete') or has_table_privilege('serwis_finanse', c.oid, 'truncate')
    or ((has_table_privilege('serwis_finanse', c.oid, 'insert') or has_table_privilege('serwis_finanse', c.oid, 'update')) and c.relname <> 'migawki_sald')
    or (has_table_privilege('serwis_finanse', c.oid, 'select') and c.relname not in ('konta', 'transakcje', 'pozycje_reczne', 'budzety_kategorii', 'ustawienia_aplikacji', 'migawki_sald')))
union all
select 'funkcja wykonywalna przez anon', p.oid::regprocedure::text
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public' and has_function_privilege('anon', p.oid, 'execute')
  and not (p.oid = to_regprocedure('public.ping()')::oid and not p.prosecdef and p.prorettype = 'int4'::regtype);
