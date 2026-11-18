# finanse — pułapki do ponownego użycia

Czytaj przed zadaniem; dopisuj tylko nową, powtarzalną pułapkę po prawdziwej wpadce. Reguły już egzekwowane bramkami są w [AGENTS.md](AGENTS.md).

## Wdrożenie

- Vercel blokuje wdrożenie, gdy autor commitu nie należy do zespołu (plan Hobby). Wdrożenie z `main` przez połączenie z GitHubem działa, gdy autorem jest właściciel zespołu; inaczej wdróż z kopii repo bez `.git`.
- Po wdrożeniu stary service worker pokazuje poprzednią wersję do drugiego wejścia. Sprawdzaj żywy bundle (`curl` po nazwie pliku), nie tylko kod 200.
- Do builda trafiają tylko zmienne `VITE_*` (publiczne). Klucz `service_role` i inne sekrety nigdy nie mogą mieć prefiksu `VITE_`.

## Dane i ustawienia

- Nowe pole `Ustawienia` zawsze z wartością domyślną w `lib/ustawienia/stale.ts` i parserem z `unknown`; stare zapisy bez pola muszą się wczytać. Dawne osobne klucze `localStorage` wciąga `migrujStareKlucze` (zapis w ustawieniach wygrywa).
- Układ Startu: kafelek nieznany w zapisie dostaje domyślną widoczność, inaczej nowe kafelki zalewają Start.
- Sumy wpływów i wydatków liczy tylko `sumyMiesiaca`. Kopie pętli sumujących rozjeżdżają kafelki (pilnuje tego `tests/spojnosc-sum.test.ts`).
- `Szuflada` odmontowuje zawartość po zamknięciu: stan początkowy formularza liczy się z danych w chwili otwarcia, nie przy starcie aplikacji.

## Narzędzia

- `typescript-eslint` nie wspiera jeszcze TypeScript 7; ESLint w katalogu głównym używa własnego `typescript@~6.0`, a `pwa` buduje i sprawdza typy swoim TS. Typy sprawdzaj poleceniem `npm run typecheck` (TS z `pwa`), nie `npx tsc` z katalogu głównego.
- `npx tsc` w katalogu bez `node_modules` pobiera obcy pakiet `tsc`: użyj `./node_modules/.bin/tsc`.
- macOS: `sed -i ''`, nie `sed -i`.

## Testy end-to-end

- `e2e/` używa Playwright w Chrome (`channel: 'chrome'`, bez pobierania przeglądarek) i **fałszywego Supabase** `https://e2e.supabase.test`: wszystkie zapytania przechwytuje `e2e/pomoc/mock.ts`, reszta sieci jest blokowana. Test nigdy nie loguje się na prawdziwe konto i nie dotyka prawdziwej bazy. Datę ustala `page.clock.setFixedTime` (wtorek 17.11.2026).
- Nowy scenariusz: scenariusz backendu przez `otworz(page, { ... })`, dane przez `e2e/pomoc/dane.ts`. Uszkodzone wiersze podawaj jako `unknown` (celowo).
- Selektory po roli i nazwie; ekrany są montowane i tylko ukrywane (`hidden`), więc `getByText` bywa wielokrotne: filtruj `.filter({ visible: true })`.
- Biblioteka `supabase-js` ponawia 503 z opóźnieniem (komunikat błędu pojawia się po kilku sekundach), 500 pokazuje od razu.
- Pola `input[type=number]` przyjmują tylko kropkę (`6.5`), przecinek w `fill` jest odrzucany przez Playwright.
- Dostępność sprawdza axe-core (WCAG 2.1 AA, poważne i krytyczne naruszenia): w jasnym motywie kolor `--plus` musi mieć kontrast co najmniej 4,5:1 na białym i na tle kart.
