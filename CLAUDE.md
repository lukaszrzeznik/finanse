# finanse — router dla Claude

[AGENTS.md](AGENTS.md) to konstytucja repozytorium; ten plik niczego do niej nie dodaje. Nawigacja: [docs/README.md](docs/README.md).

| Zadanie | Czytaj |
|---|---|
| Baza, migracje, funkcje Edge, bank | [PRZEKAZANIE](docs/PRZEKAZANIE.md), `supabase/tests/audit.sql` |
| Frontend (pwa/), wygląd, ustawienia | [pwa/README](pwa/README.md), [AGENTS](AGENTS.md) sekcja Frontend |
| Otwarte zadania | [BACKLOG](BACKLOG.md) |
| Pułapki z poprzednich sesji | [lessons](lessons.md) |

Bramki przed zakończeniem: `npm run check` (eslint, tsc, testy). Hook `.claude/hooks/lint-edited.mjs` uruchamia eslint po każdej edycji.
