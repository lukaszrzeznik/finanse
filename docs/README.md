# Dokumentacja finanse

## Na start

[AGENTS](../AGENTS.md) (zasady), [lessons](../lessons.md) (pułapki), [BACKLOG](../BACKLOG.md) (otwarte prace), potem wyłącznie dokument właściwy dla zadania.

## Właściciele informacji

| Potrzeba | Dokument |
|---|---|
| Zasady kodu, bramki, dokumentacja | [AGENTS](../AGENTS.md) |
| Bank, baza, funkcje Edge, sekrety, kroki do końca | [PRZEKAZANIE](PRZEKAZANIE.md) |
| Uprawnienia bazy po migracji | [audit.sql](../supabase/tests/audit.sql) (0 wierszy) |
| Frontend: uruchomienie, układ, wdrożenie `/lukasz` | [pwa/README](../pwa/README.md) |
| Wdrożenie (konfiguracja Vercel) | [deploy/vercel-lukasz.json](../deploy/vercel-lukasz.json) |
| Projekt wyglądu | [design/](design/) |
| Otwarte zadania | [BACKLOG](../BACKLOG.md) |
| Pułapki z poprzednich sesji | [lessons](../lessons.md) |

## Hierarchia i utrzymanie

W razie sprzeczności: AGENTS → PRZEKAZANIE → pwa/README → pozostałe. Aktualny kod ustala stan implementacji; dokument nie dowodzi wdrożenia.
Jeden temat ma jednego właściciela, pozostałe pliki linkują do niego. Plan sesji i otwarte punkty żyją w BACKLOG, historia w Git.
