# finanse — instrukcje dla programistów i agentów

Konstytucja repozytorium. Nawigacja i właściciele informacji: [docs/README.md](docs/README.md). Na starcie sesji przeczytaj [lessons.md](lessons.md); otwarte prace są w [BACKLOG.md](BACKLOG.md).

## Konstytucja

1. **Tylko TypeScript** (funkcje Edge w Deno, testy w Node). Zero JavaScriptu i Pythona w kodzie aplikacji.
2. **Zero `any` i zero rzutowań `as`** (poza `as const`). Dane z zewnątrz (JSON z banku, wiersze z bazy, localStorage) są `unknown` i przechodzą przez strażniki: `supabase/functions/_shared/guardy.ts`, `shared/inteligencja/walidacja.ts`. Brak wartości to `null` albo pusty stan, nigdy liczba zmyślona w kodzie.
3. **Nic produktowego nie jest wpisane na sztywno.** Cele, progi, podziały, nazwy, kategorie i układ ekranu to dane z ustawień albo z modelu. Wartość domyślna ma jedno miejsce (`stale.ts` obok funkcji) i jest edytowalna w aplikacji.
4. **Jedno miejsce prawdy.** Wszystko, co użytkownik ustawia, jest w obiekcie `Ustawienia` (jeden zapis na zakres konta, synchronizacja z kontem); liczby ekranów liczy `useModelFinansowy`; sumy wpływów i wydatków pochodzą z `sumyMiesiaca`; nazwa kafelka z `nazwaKafelka`; otwarta szuflada to jeden stan `OtwartaSzuflada`. Przed dodaniem helpera sprawdź, czy już istnieje (`rg 'function <nazwa>' pwa/src`).
5. **Sekrety nigdy w repo**, w logach ani w odpowiedziach API: klucz prywatny Enable Banking, `service_role`, hasło bazy, tokeny, `ADMIN_TOKEN`. Wzór zmiennych: `.env.example`.
6. **Baza:** każda tabela w `public` ma RLS. Zmiana schematu = nowa migracja (nie edytuj wgranych). Po migracji `supabase/tests/audit.sql` zwraca 0 wierszy (wyjątek: `public.ping()`). Zmiany na bazie właściciela tylko po jego wyraźnym „tak".
7. **Bank:** tylko odczyt kont (Account Information). Odczyty w tle (cron, `bank-sync`) mają limit PSD2 4 na dobę na konto i odstęp 6 h: nie obchodź go. Ręczne Zgraj (`zgraj`) to odczyt z udziałem człowieka: wysyła nagłówki PSU użytkownika (wymaga ich), nie zużywa budżetu crona i ma własne limity (30 na dobę, 20 s odstępu).
8. **Zakres:** zmiany wykraczające poza zadanie (wygląd, teksty, zakres) najpierw uzgodnij z właścicielem. Commit, push i wdrożenie robimy po prośbie; po „wypchnij i wdróż" wdrażasz od razu.

## Inżynieria (egzekwowane bramkami)

- **Pliki do 300 linii, funkcje do 150.** Za długi plik dziel; wyjątków nie dopisujemy. Jedna funkcja, komponent albo hook w pliku, typy w `typy.ts`, stałe w `stale.ts`.
- **Wygląd z dwóch miejsc:** `pwa/src/styles/tokeny.css` (wartości) i `pwa/src/styles/komponenty/` (reguły z `var(--token)`); ruch w `lib/ruch/ustawienia.ts`; nadpisanie motywu tylko przez `lib/ustawienia/zastosujMotyw.ts`. Surowe kolory wolno trzymać wyłącznie w tokenach i w palecie `lib/ustawienia/stale.ts`.
- **Komponenty (`pwa/src/ui`) nie sięgają do bazy** (`supabase.from`, `.rpc`) ani nie używają `confirm`/`alert`; dostęp do danych przez `lib/` i hooki. Dwukrokowe potwierdzenie przycisku zamiast okna.
- Cel to PWA w Chrome; aplikacja iOS dopiero na finał przez Capacitor.
- Jeden temat = jeden czytelny commit; drzewo robocze czyste przed następnym tematem. Do `lessons.md` trafiają tylko nowe, powtarzalne pułapki, nie historia wykonania.
- Testy logiki: `node:test` w `tests/`, bez sieci i prawdziwych kluczy. Test nigdy nie dowodzi wdrożenia: po wdrożeniu sprawdź żywy adres.

## Bramki jakości

| Bramka | Polecenie | Gdzie wymuszana |
|---|---|---|
| Lint (any, rzutowania, długość, zakazy w ui) | `npm run lint` | hook edycji `.claude/hooks/lint-edited.mjs`, pre-commit (lint-staged), CI |
| Typy (`strict`, nieużywane zmienne) | `npm run typecheck` | pre-commit, CI |
| Testy, w tym `tests/zasady.test.ts` | `npm test` | pre-commit, CI |
| Build | `npm run build` | CI |
| Testy end-to-end (Playwright, Chrome, backend zamockowany: nigdy prawdziwa baza ani konto) | `npm run test:e2e` | CI (job `e2e`) |

Całość lokalnie: `npm run check`. Agent `gate-fixer` ([.claude/agents/gate-fixer.md](.claude/agents/gate-fixer.md)) naprawia czerwone bramki minimalnymi zmianami. Nie wyłączaj reguły, żeby przejść; wyjątek wymaga komentarza z uzasadnieniem przy linii.

## Dokumentacja

1. Nowy `.md` powstaje tylko, gdy żaden istniejący nie pasuje. Jeden temat, jeden plik; reszta linkuje.
2. Brak ręcznie utrzymywanych liczników, dat „zweryfikowano" i kopii stanu; stały fakt trzymaj w kodzie albo generuj.
3. Nieaktualny dokument naprawiasz albo usuwasz w tej samej zmianie, bez bannerów „STALE".
4. Otwarte punkty żyją w `BACKLOG.md`, historia w Git.

## Start sesji

```bash
npm ci && npm --prefix pwa ci     # zależności (katalog główny: lint i hooki; pwa: aplikacja)
npm run check                      # eslint + tsc + testy; ma być zielone przed i po pracy
npm --prefix pwa run dev   # lokalnie: http://127.0.0.1:5174 (potrzebuje pwa/.env.local z kluczem publicznym Supabase)
```

Wdrożenie (Vercel `lukasz-finanse-app`, z `main`) i jego pułapki: [pwa/README.md](pwa/README.md), [lessons.md](lessons.md). Zmiany idą przez gałąź i PR do `main`.
