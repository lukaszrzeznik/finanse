# Prompt: przycisk „Synchronizuj” (ręczne odświeżenie z banku) i automatyczny deploy na Vercel

Wklej poniższą treść agentowi (Gemini, Codex, Claude). Repo: `lukaszrzeznik/finanse`, lokalnie `~/DevLab/repos/finanse`.

---

## Rola i zasady

Pracujesz nad aplikacją finansową Łukasza (React 19 + Vite + TypeScript w `pwa/`, Supabase `uhvgqxyclqqggoiilzea`, funkcje Edge w Deno w `supabase/functions/`). **Najpierw przeczytaj `AGENTS.md`, `lessons.md`, `docs/BACKEND_CONTRACT.md`.** Obowiązują: zero `any` i zero rzutowań `as` (poza `as const`), dane z zewnątrz jako `unknown` przez strażniki (`supabase/functions/_shared/guardy.ts`), pliki do 300 linii, jedna funkcja/komponent/hook na plik, kolory tylko z tokenów (`pwa/src/styles/tokeny.css`), nic produktowego na sztywno, polskie nazwy i komunikaty. Sekrety nigdy w repo, logach ani odpowiedziach. Zmiany na produkcyjnej bazie, wdrożenie funkcji Edge i push na `main` tylko po wyraźnym „tak” właściciela. Pracuj na własnym branchu, bez commitów na `main`.

## Krok 0: najnowsza wersja z GitHuba

```bash
cd ~/DevLab/repos/finanse
git fetch --all --prune
git checkout -b feat/synchronizuj origin/main
npm ci && npm --prefix pwa ci
npm run check
```

Przed pracą sprawdź, czy ktoś inny nie pracuje w tym samym katalogu (`git status`). Jeśli drzewo jest brudne, nie ruszaj cudzych zmian: użyj osobnego `git worktree`.

## Zadanie A: przycisk „Synchronizuj” na górze

Cel: użytkownik, siedząc przy aplikacji, jednym przyciskiem ściąga świeże dane z banku (Bank Millennium przez Enable Banking), bez czekania na cron (06/13/20 UTC). Ręczna synchronizacja pobiera **najwyżej 1 dzień wstecz** (od wczoraj do dziś, czas Warszawy), nie 90 dni.

### Jak to zrobiliśmy w Sparky (wzorzec do przeniesienia)

Źródło: repo `~/DevLab/repos/sparky`, pliki `supabase/functions/bank-sync/handlers/sync.ts`, `supabase/functions/bank-sync/index.ts`, `supabase/functions/_shared/enableBanking.ts` (+ testy `enableBanking.psu.test.ts`), po stronie aplikacji `src/lib/finance/bankApi.ts`.

1. **Nagłówki PSU = „użytkownik jest przy aplikacji”.** Enable Banking dzieli odczyty na „w tle” (limit PSD2: 4 na dobę na konto) i „online” (wykonane przy obecnym użytkowniku, poza tym limitem). Zapytanie jest online, gdy dołączymy nagłówki PSU: `Psu-Ip-Address`, `Psu-User-Agent`, `Psu-Accept`, `Psu-Accept-Language`, `Psu-Accept-Encoding`, `Psu-Referer`.
2. **Które nagłówki są wymagane, mówi bank.** Funkcja pyta `GET /aspsps?country=PL` i czyta `required_psu_headers` banku (to zapytanie do Enable Banking, nie do banku, więc nie liczy się do limitu). Wynik cache’ujemy w pamięci instancji.
3. **Wszystkie wymagane albo żadne** (`buildPsuHeaders`): jeśli brakuje któregokolwiek wymaganego nagłówka (np. geolokalizacji), zwracamy `null` i zapytanie zostaje „w tle” (liczy się do limitu). Nazwy porównujemy bez względu na wielkość liter, wartości puste ignorujemy.
4. **Dane PSU bierzemy z żądania przeglądarki do funkcji Edge:** IP z `cf-connecting-ip` lub pierwszego `x-forwarded-for`, reszta z nagłówków `user-agent`, `accept`, `accept-language`, `accept-encoding`, `referer`. Tylko dla wywołań użytkownika, nigdy dla crona.
5. **Cooldown 15 minut** dla ręcznej synchronizacji (jeśli ostatnia była niedawno, zwracamy `skipped: 'cooldown'` zamiast pytać bank).
6. **Błąd limitu banku** (`isBankReadLimit`) nie jest awarią: pokazujemy komunikat „Bank ogranicza odczyt. Pokazuję ostatnio pobrane dane; spróbuję ponownie później.” i ewentualny `Retry-After`.
7. **Każda strona transakcji trafia do bazy od razu** (upsert), więc przerwanie w połowie nie kasuje postępu.

### Co jest w finanse teraz (stan do dostosowania)

- `supabase/functions/bank-sync/index.ts`: POST, autoryzacja **tylko** nagłówkiem `x-admin-token` (`wymagajAdmina`), używa go cron `pg_cron` przez `uruchom_bank_sync()` z tokenem w Vault (`admin_token_sync`). **Tokenu administratora nie wolno wysyłać z przeglądarki.**
- `supabase/functions/bank-sync/sync.ts`: `zarezerwuj()` liczy każdy odczyt w `bank_sync_log` (limit 4 na dobę i odstęp 6 h), `synchronizuj()` pobiera saldo i transakcje (`odKiedy`: ostatnia data minus 7 dni albo 90 dni historii), upsert po `(konto_uid, klucz)`.
- `supabase/functions/_shared/eb.ts`: klient Enable Banking (JWT RS256), `pobierzSaldo`, `pobierzTransakcje(date_from, transaction_status=BOOK)`. **Brak** obsługi nagłówków PSU i `GET /aspsps`.
- Frontend czyta dane wyłącznie przez `pwa/src/lib/dane/zrodloSupabase.ts` z RLS (tabela `dostep`).

### Do zrobienia

1. **Nowa funkcja Edge `bank-sync-reczny`** (osobna od crona, `verify_jwt = true` w `supabase/config.toml`). Weryfikuje JWT użytkownika, sprawdza, że jego `user_id` jest w `public.dostep`, i dopiero wtedy używa klucza serwisowego do zapisu. Żadnego `x-admin-token` w przeglądarce.
2. **Rozszerz `_shared/eb.ts`:** parametr nagłówków PSU w `zapytaj`, `pobierzAspsp(nazwa, kraj)` z `required_psu_headers`, `zbudujNaglowkiPsu(info, wymagane)` według punktów 2–3 powyżej (z testami jednostkowymi w `tests/` w stylu `enableBanking.psu.test.ts`).
3. **Zakres 1 dnia:** w ścieżce ręcznej `date_from = dziś − 1 dzień` (czas Warszawy), bez nakładki 7 dni i bez 90-dniowej historii; saldo odświeżane zawsze. Upsert jest idempotentny, więc powtórzenie jest bezpieczne. Pierwsze podłączenie konta (brak transakcji w bazie) nadal robi cron z pełnym oknem.
4. **Limity:** gdy nagłówki PSU się zbudują (zapytanie online), ręczna synchronizacja **nie zużywa** limitu 4/dobę ani odstępu 6 h, ale ma cooldown 15 minut (liczony z `bank_sync_log`/`konta.zaktualizowano`). Gdy nagłówków nie da się zbudować, zapytanie jest „w tle”: wtedy przejdź przez `zarezerwuj()` jak cron. Zapisuj wpis w `bank_sync_log` (`start`, potem `ok`/`blad`) także dla ręcznych odczytów. Odpowiedź JSON: `{ konta, transakcje, tryb: 'online' | 'tlo', pominieto?: 'cooldown' | 'limit', zaktualizowano: ISO }`.
5. **Przycisk w nagłówku** (`pwa/src/ui/Dane.tsx`, belka `header.pasek`, obok istniejących ikon) jako osobny komponent `PrzyciskSynchronizacji.tsx` + hook `useSynchronizacja.ts` + `lib/synchronizacja/` (wywołanie funkcji, typy, strażnik odpowiedzi). Stany: spoczynek (ikona odświeżania, podpis „Zsynchronizowano 14:32” lub „X min temu”), w toku (obracająca się ikona, `aria-busy`, przycisk zablokowany), sukces (po powrocie dane przeładowane przez istniejące `ponow()` z `useDane`, krótka informacja „Pobrano N nowych”), cooldown („Odświeżono przed chwilą, spróbuj za N min”), limit banku, błąd (czytelny komunikat, bez surowych treści serwera). Uwzględnij `prefers-reduced-motion`, dostępność (aria-label, `role="status"`), wąski ekran 320–390 px bez przewijania w bok, kolory tylko z tokenów (nowy plik CSS w `pwa/src/styles/komponenty/`).
6. **Czas ostatniej synchronizacji** pokaż z `konta.zaktualizowano` (bez nowej migracji, jeśli wystarczy). Nie dopisuj tabel bez potrzeby; każda migracja musi zachować `supabase/tests/audit.sql` = 0 wierszy i przejść `tests/migracje.test.ts` (pglite).
7. **Testy:** jednostkowe (`tests/`: budowanie nagłówków PSU, zakres daty, cooldown, mapowanie odpowiedzi) i e2e Playwright (`e2e/synchronizacja.spec.ts`) na zamockowanym Supabase (`e2e/pomoc/mock.ts`: dodaj trasę `/functions/v1/bank-sync-reczny` ze scenariuszami ok / cooldown / limit / 401 / 500 / brak sieci / wolna odpowiedź). Dowód, że nic nie wychodzi do prawdziwego banku: `przechwycone.poza` puste.
8. **Wdrożenie funkcji i `config.toml` dopiero po „tak” właściciela.** W opisie PR podaj: które sekrety są potrzebne (istniejące `EB_APP_ID`, `EB_PRIVATE_KEY`, `ADMIN_TOKEN` zostają bez zmian), jaki jest limit i jak go sprawdzić.

### Kryteria akceptacji A

- Kliknięcie „Synchronizuj” (zalogowany użytkownik z `dostep`) pobiera dane z ostatniego dnia i odświeża ekran; ponowne kliknięcie w ciągu 15 minut nie woła banku.
- Użytkownik spoza `dostep` i brak JWT dostają 401/403, a admin token nigdy nie trafia do frontendu (sprawdź bundlem: `rg ADMIN_TOKEN pwa/dist`).
- Przy braku wymaganych nagłówków PSU zapytanie idzie w tle i podlega limitowi 4/dobę (test).
- `npm run check`, `npm run typecheck:e2e`, `npx playwright test` zielone.

## Zadanie B: automatyczny build i wdrożenie na Vercel po wrzuceniu na `main`

Cel: każdy push na `main` (po zielonym CI) buduje się i wdraża na produkcję Vercel Łukasza **automatycznie, bez klikania**. Gałęzie robocze (devy mają własny projekt Vercel) wdrażają się na ten osobny projekt deweloperski, nigdy na produkcję.

### Stan

- Produkcja: projekt `lukasz-finanse-app` (zespół Łukasza, rozpoznawalny po `.vercel/project.json`), obecnie auto-deploy z Git integration. Znany problem: status „Vercel” na PR bywa czerwony tylko przez mapowanie autora commitu, nie przez błąd builda.
- CI: `.github/workflows/ci.yml` (`quality`: lint, typecheck, test, build; `e2e`: Playwright). Aplikacja buduje się z `pwa/` (`npm run build` = `tsc -p . && vite build`), zmienne publiczne `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`.

### Do zrobienia

1. **`.github/workflows/deploy.yml`**:
   - wyzwalacz: `workflow_run` po ukończonym workflow „CI” na `main` z wynikiem `success` (albo `push` na `main` z `needs` na te same joby), `concurrency: { group: deploy-prod, cancel-in-progress: false }`;
   - kroki: checkout, Node 24, `npm ci && npm --prefix pwa ci`, `npx vercel pull --yes --environment=production --token=$VERCEL_TOKEN`, `npx vercel build --prod`, `npx vercel deploy --prebuilt --prod`; po wdrożeniu odczyt adresu i szybki test żywego adresu (HTTP 200 oraz obecność `index.html` z nową wersją), bo test nie dowodzi wdrożenia.
2. **`.github/workflows/deploy-dev.yml`** dla gałęzi roboczych i PR (innych niż `main`): deploy podglądu do **osobnego** projektu deweloperskiego (osobne sekrety `VERCEL_PROJECT_ID_DEV`), z komentarzem z adresem na PR. Nigdy nie używa sekretów produkcyjnych.
3. **Wersjonowanie automatyczne:** przy buildzie ustaw `VITE_APP_VERSION=RRRR.MM.DD-<sha7>` (z `git`), pokaż ją w Ustawieniach (komponent, nie na sztywno) i w meta `index.html`; na `main` po udanym wdrożeniu utwórz tag `v<wersja>` i GitHub Release z listą commitów od poprzedniego tagu (`gh release create --generate-notes`, uprawnienia `contents: write`).
4. **Bez podwójnych wdrożeń:** jeśli wdrażasz przez Actions, wyłącz automatyczne wdrożenia Git integration dla produkcji w `vercel.json` (`"git": { "deploymentEnabled": { "main": false } }`) albo zostaw tylko Git integration i usuń workflow. **Wybierz jedną ścieżkę i uzasadnij w PR**; domyślnie Actions z CLI (niezależne od mapowania autora commitu).
5. **Sekrety GitHub (ustawia właściciel, nie agent):** `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` (produkcja), `VERCEL_PROJECT_ID_DEV`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (klucz publiczny). Wypisz je w opisie PR z instrukcją, gdzie je wziąć; **nigdy** nie wpisuj wartości do repo ani logów.
6. **Dokumentacja:** sekcja „Wdrożenie” w `docs/` (jak działa, jak zrobić rollback: `vercel rollback` albo ponowne wdrożenie poprzedniego tagu, jak sprawdzić status).

### Kryteria akceptacji B

- Merge do `main` z zielonym CI wdraża produkcję w kilka minut bez ręcznych kroków; czerwone CI **nie** wdraża.
- Gałąź robocza wdraża się tylko na projekt deweloperski.
- Wersja widoczna w aplikacji zgadza się z tagiem i SHA commitu.
- Żaden sekret nie pojawia się w repo, logach Actions ani w bundlu (`rg` po `pwa/dist`).

## Dostarczenie

Dwa osobne PR-y (A: synchronizacja, B: deploy), każdy z opisem „co / jak przetestowano / co zostaje dla właściciela”, zielonymi bramkami i bez zmian w niezwiązanych plikach. Niczego nie wdrażaj na produkcję i nie ustawiaj sekretów bez wyraźnego „tak” właściciela.
