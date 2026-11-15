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
- Kod migracji `20261115150000_bank.sql` i funkcji Edge napisany, **testy lokalne przechodzą (`npm test`), nic z tego nie jest wdrożone**.
- Strony prawne i strona startowa wdrożone na Vercel (źródła w `web/`).
- Dzienny ping utrzymujący obie bazy właściciela przy życiu: workflow `ping-supabase` w **innym repo** (`lukaszrzeznik/rozliczenia-kb`, `.github/workflows/ping.yml`). Patrz pułapki.

## 5. Co zostało do zrobienia (kolejność)
1. Dostęp do wszystkiego z sekcji 7 (zgoda właściciela).
2. **Klucz prywatny i sekrety**: patrz sekcja 6. Ustaw w Supabase (`supabase secrets set` albo Management API): `EB_APP_ID`, `EB_PRIVATE_KEY`, `ADMIN_TOKEN`.
3. Wgraj migrację `20261115150000_bank.sql`, uruchom `supabase/tests/audit.sql` (0 wierszy).
4. Wdróż funkcje `bank-start`, `bank-callback`, `bank-sync` z **`verify_jwt = false`** (autoryzacja przez `x-admin-token` i jednorazowy `state`, nie przez JWT Supabase).
5. `POST bank-start` -> otwórz zwrócony `url` -> zaloguj się w Millennium (**robi właściciel**, hasła do banku nikt inny nie zna) -> sprawdź tabele `bank_sesje` i `konta`.
6. `POST bank-sync` -> sprawdź `konta.saldo` i `transakcje`. **Nie wołaj częściej niż 4x na dobę.**
7. Harmonogram: `pg_cron` albo workflow GitHub, 1-2 razy na dobę wołający `bank-sync` (nagłówek `x-admin-token` z sekretu).
8. Frontend: strona do podglądu sald i transakcji. Odczyt przez zalogowanego właściciela z politykami RLS (obecnie brak polityk, brak logowania w projekcie). Wygląd i zakres to decyzja właściciela.
9. Pamiętaj o odnowieniu zgody (sekcja 8).

## 6. Sekrety (gdzie są, nie ma ich w repo)
| Sekret | Gdzie teraz | Jak odtworzyć / zmienić |
|---|---|---|
| Klucz prywatny RSA aplikacji EB | Mac właściciela: `~/.config/enablebanking/finanse.key` (PKCS#8), ID aplikacji w `~/.config/enablebanking/env` | Certyfikat publiczny jest zarejestrowany w EB. Jeśli klucz ma trafić do innej osoby, **bezpieczniej wygenerować nową parę** (`openssl genrsa` + `openssl req -x509`) i zarejestrować nową aplikację w panelu EB (panel: Edit nie zmienia certyfikatu), niż przesyłać stary. Nie wysyłaj klucza mailem ani czatem. |
| `service_role` Supabase | panel Supabase -> Project Settings -> API | rotacja w panelu |
| Hasło bazy | panel Supabase -> Database -> Reset password | |
| Token osobisty Supabase (`sbp_…`) | konto właściciela | developer tworzy własny |
| `ADMIN_TOKEN` | jeszcze niewygenerowany | `openssl rand -hex 32`, ustaw jako sekret funkcji, zapisz w menedżerze haseł |
| Hasło/PIN do banku | tylko właściciel | nigdy nie przekazywane |

## 7. Dostępy, które właściciel musi nadać developerowi
- GitHub: dodanie jako collaborator do tego repo.
- Supabase: zaproszenie do organizacji (lub przeniesienie projektu `finanse` do nowej organizacji).
- Vercel: dodanie do zespołu albo przeniesienie projektu.
- Enable Banking: panel nie ma wielu użytkowników. Albo developer rejestruje własną aplikację (nowy klucz, nowy `EB_APP_ID`), albo pracuje przez konto właściciela.

## 8. Pułapki i ograniczenia
- **Zgoda wygasa po maks. 180 dniach** (Millennium). `bank-start` prosi o 179 dni. Odnowienie = ponowne logowanie w banku. Ostatni termin dla obecnego podpięcia w panelu: ok. **13.05.2027**. Dodaj przypomnienie i obsługę wygasłej sesji.
- **Panel EB „Link accounts” nie tworzy sesji dostępnej dla naszego kodu.** Własną sesję daje dopiero przepływ `bank-start` -> bank -> `bank-callback`. Trzeba więc zalogować się w banku jeszcze raz.
- **Limit PSD2: 4 odczyty na dobę na konto** bez obecności użytkownika. `bank-sync` ma to zaszyte, nie usuwaj.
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
