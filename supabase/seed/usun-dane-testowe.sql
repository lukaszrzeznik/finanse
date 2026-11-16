-- Usuwa dane testowe wgrane z supabase/seed/dane-testowe.sql (i tylko je). Prawdziwych kont, transakcji i budżetów nie rusza,
-- poza budżetami o kategoriach demo (jedzenie/transport/subskrypcje) - jeśli ustawiłeś własne budżety w tych kategoriach, usuń ten ostatni wiersz przed uruchomieniem.
begin;
delete from public.transakcje where konto_uid in ('demo-1', 'demo-2');
delete from public.konta where uid in ('demo-1', 'demo-2');
delete from public.bank_sesje where id = 'demo-sesja';
delete from public.pozycje_reczne where opis like '[demo]%';
delete from public.budzety_kategorii where (kategoria, limit_miesieczny) in (('jedzenie', 600), ('transport', 150), ('subskrypcje', 100));
commit;
