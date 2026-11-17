# finanse — pułapki do ponownego użycia

Czytaj przed zadaniem; dopisuj tylko nową, powtarzalną pułapkę po prawdziwej wpadce. Reguły już egzekwowane bramkami są w [AGENTS.md](AGENTS.md).

## Wdrożenie

- Vercel blokuje wdrożenie, gdy autor commitu nie należy do zespołu: wdrażaj z kopii repo bez `.git`, z `--local-config deploy/vercel-lukasz.json`. Reguły `rewrites` bywały zawodne; build trafia do `dist/lukasz`.
- Po wdrożeniu stary service worker pokazuje poprzednią wersję do drugiego wejścia. Sprawdzaj żywy bundle (`curl` po nazwie pliku), nie tylko kod 200.
- Przy buildzie z `VITE_BEZ_LOGOWANIA=1` w paczce nie ma kluczy Supabase; nie kopiuj `pwa/.env.local` do kopii wdrożeniowej.

## Dane i ustawienia

- Nowe pole `Ustawienia` zawsze z wartością domyślną w `lib/ustawienia/stale.ts` i parserem z `unknown`; stare zapisy bez pola muszą się wczytać. Dawne osobne klucze `localStorage` wciąga `migrujStareKlucze` (zapis w ustawieniach wygrywa).
- Układ Startu: kafelek nieznany w zapisie dostaje domyślną widoczność, inaczej nowe kafelki zalewają Start.
- Sumy wpływów i wydatków liczy tylko `sumyMiesiaca`. Kopie pętli sumujących rozjeżdżają kafelki (pilnuje tego `tests/spojnosc-sum.test.ts`).
- `Szuflada` odmontowuje zawartość po zamknięciu: stan początkowy formularza liczy się z danych w chwili otwarcia, nie przy starcie aplikacji.

## Narzędzia

- `typescript-eslint` nie wspiera jeszcze TypeScript 7; ESLint w katalogu głównym używa własnego `typescript@~6.0`, a `pwa` buduje i sprawdza typy swoim TS. Typy sprawdzaj poleceniem `npm run typecheck` (TS z `pwa`), nie `npx tsc` z katalogu głównego.
- `npx tsc` w katalogu bez `node_modules` pobiera obcy pakiet `tsc`: użyj `./node_modules/.bin/tsc`.
- macOS: `sed -i ''`, nie `sed -i`.
