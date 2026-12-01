-- Po ponownej zgodzie bankowej Enable Banking nadaje kontom NOWE uid (sesyjne). Stały identyfikator rachunku to identification_hash.
-- bank-callback przepisuje uid istniejącego konta na nowy, a transakcje i migawki sald podążają za nim dzięki ON UPDATE CASCADE.
-- Po wgraniu: supabase/tests/audit.sql ma zwrócić 0 wierszy.

alter table public.transakcje drop constraint transakcje_konto_uid_fkey,
  add constraint transakcje_konto_uid_fkey foreign key (konto_uid) references public.konta (uid) on delete restrict on update cascade;

alter table public.migawki_sald drop constraint migawki_sald_konto_uid_fkey,
  add constraint migawki_sald_konto_uid_fkey foreign key (konto_uid) references public.konta (uid) on delete cascade on update cascade;

-- Ten sam rachunek nie może wystąpić dwa razy (chroni przed zdublowanym kontem i transakcjami po odnowieniu zgody).
create unique index konta_identification_hash on public.konta (identification_hash) where identification_hash is not null;
