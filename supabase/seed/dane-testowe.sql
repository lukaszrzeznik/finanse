-- DANE TESTOWE (demo) dla aplikacji finanse. Wszystko oznaczone "(demo)" / prefiksem demo-.
-- Usuń jednym poleceniem: supabase/seed/usun-dane-testowe.sql. Wygenerowano 2026-11-16 (daty statyczne).
-- Sesja jest "zastapiona", więc bank-sync (tylko status 'aktywna') nigdy jej nie dotyka.
begin;

delete from public.transakcje where konto_uid in ('demo-1', 'demo-2');
delete from public.konta where uid in ('demo-1', 'demo-2');
delete from public.bank_sesje where id = 'demo-sesja';

insert into public.bank_sesje (id, bank, kraj, wazna_do, status) values ('demo-sesja', 'Demo', 'PL', now() + interval '10 years', 'zastapiona');

insert into public.konta (uid, sesja_id, iban_koniec, nazwa, waluta, saldo, saldo_typ, saldo_data) values
  ('demo-1', 'demo-sesja', '4821', 'Konto osobiste (demo)', 'PLN', 8423.17, 'demo', now()),
  ('demo-2', 'demo-sesja', '9035', 'Oszczędności (demo)', 'PLN', 25100, 'demo', now());

insert into public.transakcje (konto_uid, klucz, data, kwota, waluta, kontrahent, opis, status) values
('demo-1', 'demo-t0', '2026-11-10', 4200, 'PLN', 'DTMS Sp. z o.o.', 'Wynagrodzenie', 'BOOK'),
('demo-1', 'demo-t1', '2026-11-08', -1650, 'PLN', 'Wynajem', 'Czynsz', 'BOOK'),
('demo-1', 'demo-t2', '2026-11-09', -49, 'PLN', 'Spotify', 'Rodzina', 'BOOK'),
('demo-1', 'demo-t3', '2026-11-10', -210, 'PLN', 'Zdrofit', 'Karnet', 'BOOK'),
('demo-1', 'demo-t4', '2026-11-12', -59.99, 'PLN', 'Netflix', 'Subskrypcja', 'BOOK'),
('demo-1', 'demo-t5', '2026-11-11', -1000, 'PLN', 'Oszczędności (demo)', 'Odkładanie', 'BOOK'),
('demo-2', 'demo-t6', '2026-11-11', 1000, 'PLN', 'Konto osobiste (demo)', 'Odkładanie', 'BOOK'),
('demo-1', 'demo-t7', '2026-11-01', -18, 'PLN', 'Biedronka', 'Zakupy spożywcze', 'BOOK'),
('demo-1', 'demo-t8', '2026-11-04', -55.9, 'PLN', 'Żabka', 'Przekąski', 'BOOK'),
('demo-1', 'demo-t9', '2026-11-07', -93.8, 'PLN', 'Lidl', 'Zakupy spożywcze', 'BOOK'),
('demo-1', 'demo-t10', '2026-11-10', -129, 'PLN', 'Orlen', 'Paliwo', 'BOOK'),
('demo-1', 'demo-t11', '2026-11-13', -26.9, 'PLN', 'Uber', 'Przejazd', 'BOOK'),
('demo-1', 'demo-t12', '2026-11-16', -64.8, 'PLN', 'Rossmann', 'Drogeria', 'BOOK'),
('demo-1', 'demo-t13', '2026-10-10', 4200, 'PLN', 'DTMS Sp. z o.o.', 'Wynagrodzenie', 'BOOK'),
('demo-1', 'demo-t14', '2026-10-08', -1650, 'PLN', 'Wynajem', 'Czynsz', 'BOOK'),
('demo-1', 'demo-t15', '2026-10-09', -49, 'PLN', 'Spotify', 'Rodzina', 'BOOK'),
('demo-1', 'demo-t16', '2026-10-10', -210, 'PLN', 'Zdrofit', 'Karnet', 'BOOK'),
('demo-1', 'demo-t17', '2026-10-12', -59.99, 'PLN', 'Netflix', 'Subskrypcja', 'BOOK'),
('demo-1', 'demo-t18', '2026-10-20', -95, 'PLN', 'Orange', 'Abonament', 'BOOK'),
('demo-1', 'demo-t19', '2026-10-25', -79, 'PLN', 'UPC', 'Internet', 'BOOK'),
('demo-1', 'demo-t20', '2026-10-11', -1000, 'PLN', 'Oszczędności (demo)', 'Odkładanie', 'BOOK'),
('demo-2', 'demo-t21', '2026-10-11', 1000, 'PLN', 'Konto osobiste (demo)', 'Odkładanie', 'BOOK'),
('demo-1', 'demo-t22', '2026-10-03', -29, 'PLN', 'Orlen', 'Paliwo', 'BOOK'),
('demo-1', 'demo-t23', '2026-10-06', -66.9, 'PLN', 'Uber', 'Przejazd', 'BOOK'),
('demo-1', 'demo-t24', '2026-10-09', -104.8, 'PLN', 'Rossmann', 'Drogeria', 'BOOK'),
('demo-1', 'demo-t25', '2026-10-12', -140, 'PLN', 'Pyszne.pl', 'Obiad', 'BOOK'),
('demo-1', 'demo-t26', '2026-10-15', -37.9, 'PLN', 'Zalando', 'Zamówienie online', 'BOOK'),
('demo-1', 'demo-t27', '2026-10-18', -75.8, 'PLN', 'Biedronka', 'Zakupy spożywcze', 'BOOK'),
('demo-1', 'demo-t28', '2026-10-21', -111, 'PLN', 'Żabka', 'Przekąski', 'BOOK'),
('demo-1', 'demo-t29', '2026-10-24', -148.9, 'PLN', 'Lidl', 'Zakupy spożywcze', 'BOOK'),
('demo-1', 'demo-t30', '2026-10-27', -46.8, 'PLN', 'Orlen', 'Paliwo', 'BOOK'),
('demo-1', 'demo-t31', '2026-09-10', 4200, 'PLN', 'DTMS Sp. z o.o.', 'Wynagrodzenie', 'BOOK'),
('demo-1', 'demo-t32', '2026-09-08', -1650, 'PLN', 'Wynajem', 'Czynsz', 'BOOK'),
('demo-1', 'demo-t33', '2026-09-09', -49, 'PLN', 'Spotify', 'Rodzina', 'BOOK'),
('demo-1', 'demo-t34', '2026-09-10', -210, 'PLN', 'Zdrofit', 'Karnet', 'BOOK'),
('demo-1', 'demo-t35', '2026-09-12', -59.99, 'PLN', 'Netflix', 'Subskrypcja', 'BOOK'),
('demo-1', 'demo-t36', '2026-09-20', -95, 'PLN', 'Orange', 'Abonament', 'BOOK'),
('demo-1', 'demo-t37', '2026-09-25', -79, 'PLN', 'UPC', 'Internet', 'BOOK'),
('demo-1', 'demo-t38', '2026-09-11', -1000, 'PLN', 'Oszczędności (demo)', 'Odkładanie', 'BOOK'),
('demo-2', 'demo-t39', '2026-09-11', 1000, 'PLN', 'Konto osobiste (demo)', 'Odkładanie', 'BOOK'),
('demo-1', 'demo-t40', '2026-09-05', -40, 'PLN', 'Pyszne.pl', 'Obiad', 'BOOK'),
('demo-1', 'demo-t41', '2026-09-08', -77.9, 'PLN', 'Zalando', 'Zamówienie online', 'BOOK'),
('demo-1', 'demo-t42', '2026-09-11', -115.8, 'PLN', 'Biedronka', 'Zakupy spożywcze', 'BOOK'),
('demo-1', 'demo-t43', '2026-09-14', -151, 'PLN', 'Żabka', 'Przekąski', 'BOOK'),
('demo-1', 'demo-t44', '2026-09-17', -48.9, 'PLN', 'Lidl', 'Zakupy spożywcze', 'BOOK'),
('demo-1', 'demo-t45', '2026-09-20', -86.8, 'PLN', 'Orlen', 'Paliwo', 'BOOK'),
('demo-1', 'demo-t46', '2026-09-23', -122, 'PLN', 'Uber', 'Przejazd', 'BOOK'),
('demo-1', 'demo-t47', '2026-09-26', -19.9, 'PLN', 'Rossmann', 'Drogeria', 'BOOK'),
('demo-1', 'demo-t48', '2026-09-02', -57.8, 'PLN', 'Pyszne.pl', 'Obiad', 'BOOK'),
('demo-1', 'demo-t49', '2026-08-10', 4200, 'PLN', 'DTMS Sp. z o.o.', 'Wynagrodzenie', 'BOOK'),
('demo-1', 'demo-t50', '2026-08-08', -1650, 'PLN', 'Wynajem', 'Czynsz', 'BOOK'),
('demo-1', 'demo-t51', '2026-08-09', -49, 'PLN', 'Spotify', 'Rodzina', 'BOOK'),
('demo-1', 'demo-t52', '2026-08-10', -210, 'PLN', 'Zdrofit', 'Karnet', 'BOOK'),
('demo-1', 'demo-t53', '2026-08-12', -59.99, 'PLN', 'Netflix', 'Subskrypcja', 'BOOK'),
('demo-1', 'demo-t54', '2026-08-20', -95, 'PLN', 'Orange', 'Abonament', 'BOOK'),
('demo-1', 'demo-t55', '2026-08-25', -79, 'PLN', 'UPC', 'Internet', 'BOOK'),
('demo-1', 'demo-t56', '2026-08-11', -1000, 'PLN', 'Oszczędności (demo)', 'Odkładanie', 'BOOK'),
('demo-2', 'demo-t57', '2026-08-11', 1000, 'PLN', 'Konto osobiste (demo)', 'Odkładanie', 'BOOK'),
('demo-1', 'demo-t58', '2026-08-07', -51, 'PLN', 'Żabka', 'Przekąski', 'BOOK'),
('demo-1', 'demo-t59', '2026-08-10', -88.9, 'PLN', 'Lidl', 'Zakupy spożywcze', 'BOOK'),
('demo-1', 'demo-t60', '2026-08-13', -126.8, 'PLN', 'Orlen', 'Paliwo', 'BOOK'),
('demo-1', 'demo-t61', '2026-08-16', -22, 'PLN', 'Uber', 'Przejazd', 'BOOK'),
('demo-1', 'demo-t62', '2026-08-19', -59.9, 'PLN', 'Rossmann', 'Drogeria', 'BOOK'),
('demo-1', 'demo-t63', '2026-08-22', -97.8, 'PLN', 'Pyszne.pl', 'Obiad', 'BOOK'),
('demo-1', 'demo-t64', '2026-08-25', -133, 'PLN', 'Zalando', 'Zamówienie online', 'BOOK'),
('demo-1', 'demo-t65', '2026-08-01', -30.9, 'PLN', 'Biedronka', 'Zakupy spożywcze', 'BOOK'),
('demo-1', 'demo-t66', '2026-08-04', -68.8, 'PLN', 'Żabka', 'Przekąski', 'BOOK'),
('demo-1', 'demo-t67', '2026-11-16', -42.9, 'PLN', 'Biedronka', 'Zakupy spożywcze', 'BOOK');

-- ręczne pozycje gotówkowe (autor = pierwszy użytkownik z tabeli dostep)
delete from public.pozycje_reczne where opis like '[demo]%';
insert into public.pozycje_reczne (data, kwota, kontrahent, opis, autor)
select v.data::date, v.kwota, v.kontrahent, v.opis, (select user_id from public.dostep order by user_id limit 1)
from (values
  (to_char(current_date - 12, 'YYYY-MM-DD'), 300.00, 'Bankomat', '[demo] Wypłata z bankomatu'),
  (to_char(current_date - 9,  'YYYY-MM-DD'), -48.50, 'Targ warzywny', '[demo] Warzywa i owoce'),
  (to_char(current_date - 5,  'YYYY-MM-DD'), -12.00, 'Kiosk', '[demo] Bułki'),
  (to_char(current_date - 2,  'YYYY-MM-DD'), -35.00, 'Fryzjer', '[demo] Strzyżenie')
) as v(data, kwota, kontrahent, opis)
where exists (select 1 from public.dostep);

-- budżety na kategorie (identyfikatory domyślnych kategorii aplikacji)
insert into public.budzety_kategorii (kategoria, limit_miesieczny) values ('jedzenie', 600), ('transport', 150), ('subskrypcje', 100)
on conflict (kategoria) do nothing;

commit;
