# Przekazanie projektu „finanse”

Stan na **15.11.2026**. Ten dokument ma wystarczyć, żeby dokończyć projekt bez pytania o historię. **Nie zawiera sekretów** (patrz sekcja „Sekrety”).

## 1. Co to jest
Osobiste narzędzie jednej osoby: salda i transakcje z jej konta osobistego w **Banku Millennium** trafiają przez **Enable Banking** (agregator PSD2, tylko odczyt) do bazy **Supabase**. Docelowo: prosta strona do przeglądania danych (jej jeszcze nie ma).

## 2. Identyfikatory (publiczne, nie są sekretem)
| Co | Wartość |
|---|---|
| Supabase projekt | `uhvgqxyclqqggoiilzea`, https://uhvgqxyclqqggoiilzea.supabase.co, eu-west-1, plan Free |
| Organizacja Supabase | `asgyezeqgeispvmgjorj` (wspólna z innym projektem właściciela, `vymdhcdyywatxwgxfepm`; to osobna baza, nie ruszać) |
| Enable Banking aplikacja | `1cbb9aef-dc52-40d9-af53-64c540eb552a`, środowisko Production, tryb **Account Information – Restricted** |
| Redirect URL (zarejestrowany) | `https://uhvgqxyclqqggoiilzea.supabase.co/functions/v1/bank-callback` |
| Vercel projekt | `finanse` (id `prj_g9p4r5RxsRR9zK0wIlxfH2QObAEj`), zakres/zespół `karolina-bartak` (konto właściciela, plan Hobby) |
| Domena stron | https://finanse-dziennik.vercel.app (`/`, `/prywatnosc.html`, `/regulamin.html`); adresy prywatności i regulaminu są wpisane w Enable Banking |

## 3. Architektura i przepływ
1. Właściciel woła **`bank-start`** (POST, nagłówek `x-admin-token`) i dostaje link do logowania w Millennium.
2. Loguje się w banku, zatwierdza zgodę w aplikacji mobilnej. Bank odsyła na **`bank-callback`** (publiczny GET z `state` i `code`).
3. `bank-callback` przyjmuje tylko jednorazowy, 15-minutowy `state` z tabeli `bank_autoryzacje`, wymienia kod na sesję (`POST /sessions`) i zapisuje sesję oraz konta.
4. **`bank-sync`** (POST, `x-admin-token`) pobiera saldo i transakcje (od ostatniej daty minus 7 dni, pierwszy raz 90 dni) i robi upsert. Pilnuje limitu: max 4 udane odczyty na dobę i odstęp min. 6 h.
5. Tabele (`bank_autoryzacje`, `bank_sesje`, `konta`, `transakcje`, `bank_sync_log`) mają RLS bez polityk: czyta je tylko `service_role`, czyli funkcje.

Podpis zapytań do Enable Banking: JWT RS256 (`kid` = id aplikacji, `iss` = `enablebanking.com`, `aud` = `api.enablebanking.com`), kod w `supabase/functions/_shared/jwt.ts`.

## 4. Co jest zrobione
- Konto Enable Banking, aplikacja zarejestrowana i aktywna, konto Millennium podpięte w panelu EB (to NIE jest sesja API, patrz pułapki).
- Baza `finanse`: wgrana tylko funkcja `public.ping()` (migracja `20261115120000_ping.sql`).
- **Wdrożone 15.11.2026** na projekt `finanse`: migracja `bank` (tabele, RLS; audyt = 0 wierszy), funkcje Edge `bank-start`, `bank-callback`, `bank-sync` (`verify_jwt = false`), sekrety funkcji `EB_APP_ID`, `EB_PRIVATE_KEY`, `ADMIN_TOKEN` (ustawione przez właściciela; wartości widać tylko po stronie właściciela). Przetestowane: odmowy bez tokenu (401), zły state w callbacku (400), `bank-start` z tokenem zwraca prawdziwy adres logowania Enable Banking (podpis kluczem z sekretów jest akceptowany). **Nie przetestowane na prawdziwych danych**: `bank-callback` po zalogowaniu w banku i `bank-sync`. (Stan z 15.11. Od 17.11.2026 właściciel zalogował się w banku, pierwszy `bank-sync` przeszedł: 1 konto, 481 transakcji z 90 dni, dane demo usunięte.)
- Strony prawne i strona startowa wdrożone na Vercel (źródła w `web/`).
- Dzienny ping utrzymujący obie bazy właściciela przy życiu: workflow `ping-supabase` w **innym repo** (`lukaszrzeznik/rozliczenia-kb`, `.github/workflows/ping.yml`). Patrz pułapki.

## Harmonogram synchronizacji (17.11.2026)
- Migracja `20261117180000_cron_bank_sync.sql`: funkcja `public.uruchom_bank_sync()` (security definer, brak dostępu dla anon/authenticated) woła `bank-sync` przez `pg_net`, trzy joby `pg_cron`: `bank-sync-rano` (06:00 UTC), `bank-sync-poludnie` (13:00), `bank-sync-wieczor` (20:00). Odstępy 7 h, 7 h, 10 h; limit 4 odczytów na dobę dotyczy crona; ręczne Zgraj liczy się osobno (sekcja „Zgraj, daty z banku i wdrożenie”).
- Token `ADMIN_TOKEN` leży w Vault pod nazwą `admin_token_sync` (nie w repo, nie w komendzie crona). **Rotacja tokenu = zmiana w dwóch miejscach**: sekret funkcji Edge `ADMIN_TOKEN` oraz sekret Vault (`vault.update_secret`). Po rotacji w jednym miejscu cron dostanie 401 po cichu.
- Odmowa z `bank-sync` (429 odstęp/limit) nie zużywa budżetu odczytów. Ręczne Zgraj nie wpływa na budżet crona ani jego odstęp 6 h.
- Wynik uruchomień: `select * from net._http_response order by id desc;` (czyszczone po kilku godzinach), `select * from cron.job_run_details order by start_time desc;` i `bank_sync_log`. **Brak alertu**: sprawdź, czy `bank_sync_log` ma wpis `ok` z ostatnich 24 h, i wygasła zgoda (ok. 13.05.2027) da ciche błędy.

## 5. Co zostało do zrobienia (kolejność)
1. Dostęp do wszystkiego z sekcji 7 (zgoda właściciela). **Kroki 2-4 (sekrety, migracja, funkcje) są już zrobione, patrz sekcja 4.**
5. `POST bank-start` -> otwórz zwrócony `url` -> zaloguj się w Millennium (**robi właściciel**, hasła do banku nikt inny nie zna) -> sprawdź tabele `bank_sesje` i `konta`.
6. `POST bank-sync` -> sprawdź `konta.saldo` i `transakcje`. **Nie wołaj częściej niż 4x na dobę.**
7. ~~Harmonogram~~ **zrobione 17.11.2026**: `pg_cron` 3 razy na dobę (06:00, 13:00, 20:00 UTC), patrz „Harmonogram synchronizacji” niżej.
8. Frontend: strona do podglądu sald i transakcji. Odczyt przez zalogowanego właściciela z politykami RLS (obecnie brak polityk, brak logowania w projekcie). Wygląd i zakres to decyzja właściciela.
9. Pamiętaj o odnowieniu zgody (sekcja 8).

## 6. Sekrety (gdzie są, nie ma ich w repo)
| Sekret | Gdzie teraz | Jak odtworzyć / zmienić |
|---|---|---|
| Klucz prywatny RSA aplikacji EB | Mac właściciela: `~/.config/enablebanking/finanse.key` (PKCS#8), ID aplikacji w `~/.config/enablebanking/env` | Certyfikat publiczny jest zarejestrowany w EB. Jeśli klucz ma trafić do innej osoby, **bezpieczniej wygenerować nową parę** (`openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:2048` + `openssl req -new -x509`; **format musi być PKCS#8**, kod nie wczyta PKCS#1 z `openssl genrsa`) i zarejestrować nową aplikację w panelu EB na koncie właściciela (w formularzu Edit nie ma pola certyfikatu: obserwacja z 15.11.2026), niż przesyłać stary. Nowy klucz przekazuj wyłącznie przez menedżer haseł. Nie wysyłaj klucza mailem ani czatem. |
| `service_role` Supabase | panel Supabase -> Project Settings -> API | rotacja w panelu |
| Hasło bazy | panel Supabase -> Database -> Reset password | |
| Token osobisty Supabase (`sbp_…`) | konto właściciela | developer tworzy własny |
| `ADMIN_TOKEN` | wygenerowany, jest sekretem funkcji i w `~/.config/enablebanking/env` właściciela | właściciel przekazuje developerowi przez menedżer haseł; zmiana: nowy `openssl rand -hex 32` i `supabase secrets set` |
| Hasło/PIN do banku | tylko właściciel | nigdy nie przekazywane |

## 7. Dostępy, które właściciel musi nadać developerowi
- GitHub: dodanie jako collaborator do tego repo.
- Supabase: **uwaga, organizacja `asgyezeqgeispvmgjorj` zawiera także inny projekt właściciela z danymi klienta**. Rola w organizacji daje dostęp do wszystkich jej projektów. Bezpieczniej przenieść projekt `finanse` do osobnej organizacji (Supabase: Project Settings -> General -> Transfer project) i zaprosić developera tylko tam.
- Vercel: **na razie niepotrzebny**. Strony prawne są statyczne i już wdrożone, deploy robi właściciel. Zespół Vercel o nazwie `karolina-bartak` zawiera też inne projekty, więc nie dodawaj tam developera. Gdy powstanie frontend: przenieś projekt `finanse` do osobnego zespołu albo załóż nowy. Jeśli podłączysz to repo do Vercela, ustaw **Root Directory = `web`** (inaczej opublikujesz cały kod i dokumenty).
- Polityka prywatności (`web/prywatnosc.html`) mówi, że dostęp do danych ma wyłącznie właściciel. Gdy developer dostaje dostęp do bazy z danymi produkcyjnymi, **zmień ten tekst albo daj mu bazę bez danych bankowych**.
- Enable Banking: panel nie ma wielu użytkowników. Albo developer rejestruje własną aplikację (nowy klucz, nowy `EB_APP_ID`), albo pracuje przez konto właściciela.

## 8. Pułapki i ograniczenia
- **Zgoda wygasa po maks. 180 dniach** (Millennium). `bank-start` prosi o 179 dni. Odnowienie = ponowne logowanie w banku. Ostatni termin dla obecnego podpięcia w panelu: ok. **13.05.2027**. Dodaj przypomnienie i obsługę wygasłej sesji.
- **Panel EB „Link accounts” nie tworzy sesji dostępnej dla naszego kodu.** Własną sesję daje dopiero przepływ `bank-start` -> bank -> `bank-callback`. Trzeba więc zalogować się w banku jeszcze raz.
- **Limit PSD2: 4 odczyty na dobę na konto** bez obecności użytkownika. `bank-sync` ma to zaszyte, nie usuwaj. Ręczne Zgraj (z nagłówkami PSU użytkownika) tego limitu nie dotyczy.
- Aplikacja jest w trybie **Restricted**: dostęp tylko do podpiętych kont właściciela. Pełna produkcja wymaga weryfikacji firmy w EB.
- Plan **Free Supabase wstrzymuje projekt** po kilku dniach bez aktywności. Pinguje go workflow z repo `rozliczenia-kb` (wołanie `/rest/v1/rpc/ping`). To zależność między repozytoriami: jeśli tamto repo zostanie zarchiwizowane, ping stanie. Warto przenieść ten workflow tutaj.
- Projekt Vercel stoi w zespole o nazwie `karolina-bartak`; automatyczny alias `finanse-karolina-bartak.vercel.app` nadal działa. Domena `finanse-dziennik.vercel.app` jest dodana ręcznie.
- Vercel Authentication jest **wyłączone** w projekcie (strony prawne muszą być publiczne dla Enable Banking).
- Z banku zapisujemy tylko końcówkę IBAN (4 cyfry). Pełnego numeru konta nie ma w bazie.
- `bank-callback` jest publiczny z założenia (tak działa przekierowanie z banku). Chroni go jednorazowy, krótkotrwały `state`; nie loguje kodów ani tokenów.
- Brak typów bazy dla klienta Supabase w funkcjach: odpowiedzi z bazy są traktowane jako `unknown` i sprawdzane strażnikami. Jeśli dodasz generowanie typów, zachowaj zasadę zero `any`.

## 9. Źródła wiedzy
- Dokumentacja Enable Banking: https://enablebanking.com/docs/ (Polska: `/docs/markets/pl/`).
- Dostawca, Millennium: przekierowanie, SCA w aplikacji mobilnej, automatyczne przełączanie do aplikacji nie działa.

## 10. Otwarte punkty z recenzji kodu (15.11.2026)
- **Stałość `uid` konta między sesjami (do sprawdzenia przed pierwszym odnowieniem zgody).** Klucz transakcji to `(konto_uid, klucz)`. Jeśli Enable Banking nadaje nowej sesji nowe `uid` dla tego samego rachunku, po odnowieniu zgody pojawi się „drugie konto” i do 90 dni zdublowanych transakcji. W dokumentacji EB (AccountResource) poszukaj stałego identyfikatora rachunku (`identification_hash`?) i zmapuj nim `konta`. **[GUESS]: niezweryfikowane, brak jeszcze żadnej sesji.**
- **Kształty odpowiedzi `/sessions`, `/accounts/{uid}/balances`, `/transactions` pochodzą z dokumentacji i nie były sprawdzone na prawdziwych danych.** Parser odrzuca niepełne wpisy po cichu. `bank-callback` rzuca błąd, gdy sesja nie ma kont, ale puste `transakcje` nie dadzą błędu: po pierwszym syncu porównaj liczbę transakcji z bankowością.
- **Wiersze transakcji nigdy nie są usuwane.** Transakcja, którą bank zmienił (opis) albo wycofał, zostaje jako duplikat lub fantom. Rozważ reconcylację.
- **Transakcja zaksięgowana wstecz o więcej niż 7 dni** (`NAKLADKA_DNI`) nie zostanie pobrana.
- `bank-sync` ma limit 4 odczytów na dobę i odstęp 6 h; do limitu liczą się też próby nieudane i przerwane (wpis `start` w `bank_sync_log`). Nie ma timeoutu na `fetch` do banku.
- Typy nie są sprawdzane automatycznie (`npm test` usuwa typy). Przed wdrożeniem uruchom `deno check supabase/functions/*/index.ts`.
- Logi platformy Supabase mogą zawierać pełny adres `bank-callback` z `code` i `state` (kod jest jednorazowy, ryzyko niskie).
- Migracja `20261115120000_ping.sql` jest idempotentna (`create or replace`), bo na projekcie `finanse` funkcja była wgrana wcześniej ręcznie. Jeśli używasz `supabase db push`, sprawdź `supabase_migrations.schema_migrations` i ewentualnie `supabase migration repair`.
- Repo nie ma `deno.json` ani tsconfig.

## 11. Uprawnienia na GitHubie
Repo jest na koncie osobistym właściciela. GitHub nie pozwala w takim repo nadać collaboratorowi roli administratora (tylko `read`/`write`). Developer ma `write`: może pushować i scalać pull requesty. Zmiana ustawień repo, usuwanie i zarządzanie dostępem zostają u właściciela. Pełne uprawnienia wymagałyby przeniesienia repo do organizacji GitHub (decyzja właściciela).


## Zgraj, daty z banku i wdrożenie (18.11.2026)
- **Przycisk Zgraj** (nagłówek aplikacji) woła funkcję Edge `zgraj` jako zalogowany użytkownik z listy `dostep` (token Auth + `dostep` sprawdzane w funkcji, `verify_jwt = false`; CORS z sekretu `APP_ORIGINS`, adresy po przecinku). Funkcja przekazuje do Enable Banking nagłówki użytkownika obecnego (`Psu-Ip-Address`, `Psu-User-Agent`): według FAQ Enable Banking bank nie stosuje wtedy limitu odczytów w tle (4/dobę). Millennium nie wymaga żadnych nagłówków PSU (`GET /aspsps`). Cron (`bank-sync`) nagłówków PSU nie wysyła.
- **Limity** w `bank_sync_log` (kolumna `zrodlo`): cron 4/dobę i 6 h odstępu; ręczne Zgraj 30/dobę i 20 s odstępu, liczone osobno. Ręczny odczyt nie zużywa budżetu crona.
- **Daty:** `transakcje.data` to data księgowania, obok `data_transakcji` (np. dzień płatności kartą) i `data_waluty`. API Enable Banking zwraca tylko daty, **godzin transakcji nie ma** (pola `booking_date`, `value_date`, `transaction_date` są datami RRRR-MM-DD). Szczegóły transakcji pokazują wszystkie trzy daty, gdy się różnią.
- **`konta.identification_hash`:** stały identyfikator rachunku. Po ponownej zgodzie (przed ~13.05.2027) `uid` konta w Enable Banking jest inny; dopasuj nowe konta po tym haszu (jeszcze niezaimplementowane: bez tego powstanie drugie konto i zdublowane transakcje).
- **Wdrożenie:** commity właściciela wdraża integracja Git z Vercel. Commity innych autorów Vercel blokuje (plan Hobby), także gdy wdrożenie uruchamia Git albo Deploy Hook (stan BLOCKED). Nie blokuje wdrożenia utworzonego przez API z tokenem właściciela, dlatego job `wdrozenie` w `.github/workflows/ci.yml` po zielonym CI tworzy wdrożenie przez API (`gitSource` z SHA commita) i czeka na wynik; kończy się błędem, gdy wdrożenie nie jest READY. Wymaga sekretu GitHub `VERCEL_TOKEN` (Vercel -> Account Settings -> Tokens, zespół Karolina Bartak).
