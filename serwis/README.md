# Serwis finansów (VPS)

Mały, osobny proces dla aplikacji finansowej. Nic nie wystawia na zewnątrz (brak portów); wszystkie wyniki trafiają do bazy i są widoczne w aplikacji.

## Co robi
| Zadanie | Kiedy | Efekt |
|---|---|---|
| `migawka` | codziennie 03:05 (Warszawa) | zapisuje dzisiejsze salda kont w `migawki_sald` (źródło `odczyt`) |
| `odtworz` | ręcznie, raz po wdrożeniu | odtwarza historię sald wstecz z zaksięgowanych transakcji (źródło `odtworzone`; nigdy nie nadpisuje odczytu) |
| `kopia` | codziennie 03:20 | szyfrowana (AES-256-GCM) kopia 6 tabel w wolumenie, zostaje `ILE_KOPII` najnowszych; sekrety banku i lista dostępu nie wchodzą do kopii |

Aplikacja pokazuje wykres „Środki na kontach w czasie” z `migawki_sald`; część odtworzona jest oznaczona jako szacunek.

## Uprawnienia
Serwis łączy się rolą `serwis_finanse` (migracja `20261118100000_migawki_sald.sql`): odczyt 5 tabel danych, zapis tylko `migawki_sald`, bez `delete`, bez dostępu do `bank_sesje` i `dostep`. Granice sprawdza `supabase/tests/audit.sql` i `tests/migracje.test.ts`.

## Wdrożenie (po zgodzie właściciela danych)
1. Właściciel bazy stosuje migrację i ustawia hasło: `alter role serwis_finanse with login password '<losowe>';`.
2. Na VPS w osobnym katalogu: skopiuj `serwis/` i `.env.example` jako `.env`, uzupełnij `DATABASE_URL` i `KLUCZ_KOPII`.
3. Obok `.env` połóż `ca.crt` (korzeń łańcucha TLS bazy, np. `openssl s_client -starttls postgres -connect <host>:5432 -showcerts`, ostatni certyfikat), bo połączenie weryfikuje certyfikat.
4. `docker compose up -d --build`, potem jednorazowo `docker compose run --rm serwis node src/index.ts odtworz`.
5. Log: `docker compose logs -f`.

## Przywracanie kopii
`docker compose run --rm serwis node src/index.ts odszyfruj /kopie/kopia-RRRR-MM-DD.fwk /kopie/wyjscie.jsonl` – plik JSONL (`{tabela, wiersz}` w linii) do ręcznego wczytania. Klucz `KLUCZ_KOPII` trzymaj osobno od serwera.
