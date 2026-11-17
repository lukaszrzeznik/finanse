# finanse PWA

React + Vite + TypeScript + Motion. Uruchomienie: `npm run dev` (http://127.0.0.1:5174/), build: `npm run build`.
Klucz publiczny Supabase: `.env.local` (wzór: `.env.example`). Aplikacja pokazuje wyłącznie prawdziwe dane po zalogowaniu; nie ma trybu demo ani danych na sztywno.

## Zasady kodu
Obowiązują zasady z [AGENTS.md](../AGENTS.md) (zero `any` i rzutowań, nic na sztywno, pliki do 300 linii, wygląd z tokenów, komponenty bez dostępu do bazy). Bramki: `npm run check` w katalogu głównym.

## Układ
`lib/<temat>/<funkcja>.ts` (format, dane, analiza, kategorie, klient, miesiac, ruch), `hooks/`, `ui/` (jeden komponent na plik), `styles/`.
Testy logiki: `node --test tests/analiza.test.ts` w katalogu głównym repo.

## Lokalne ekrany
Nawigacja: `#start`, `#transakcje`, `#kategorie`, `#analiza`, `#plan`. Wybrany miesiąc jest wspólny; filtry historii są niezależne od wyboru konta na ekranie Start.

## Personalizacja i szybkie wpisy
Ustawienia pozwalają wybrać jasny, ciemny lub systemowy motyw oraz presety Liquid Glass, Ocean, Lawenda i Minimal. Kategorie ręcznych wydatków wybiera się bez wpisywania nazwy sklepu; ostatnie wpisy można powtórzyć jednym przyciskiem. Wszystkie ustawienia (wygląd, układ Startu, kategorie, reguły, kredyt, profil B2B) są w jednym zapisie ustawień: lokalnie w przeglądarce, a po zalogowaniu synchronizowane z kontem. Schemat bankowy i integracja Open Banking pozostają bez zmian.

## Kapitał i rozwój
Start pokazuje ujęty majątek netto w PLN i osobno przepływy wybranego miesiąca. Plan pozwala zapisać cel wpływów, rezerwę, proporcje alokacji i ręczne aktywa/zobowiązania poza saldami kont. Scenariusz jest prostym rachunkiem przy stałych założeniach, bez przewidywania zwrotów. Profil i wyceny są zapisywane lokalnie w tej przeglądarce.

## Wdrożenie (Vercel `lukasz-finanse-app`)
Projekt jest podpięty do repo `lukaszrzeznik/finanse`, gałąź `main`. Build z `vercel.json`/ustawień projektu: `cd pwa && npx tsc -p . && npx vite build --outDir dist`, wyjście `pwa/dist`. Zmienne środowiskowe (publiczne): `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`. Żadnych sekretów w buildzie.
Po aktualizacji service worker podmienia wersję dopiero przy drugim wejściu na stronę. Wdrożony bundle sprawdzaj po nazwie pliku (`curl`), nie samym kodem 200.

## Kategorie uczące się
Sprzedawca to `kluczSprzedawcy` (kontrahent albo nazwa sklepu z opisu płatności kartą). Reguły z Twoich decyzji (`ustawienia.reguly`) działają wstecz i na przyszłość. `rozstrzygnij` dokłada reguły nauczone samodzielnie (słowo wspólne dla co najmniej 2 znanych sprzedawców z tej samej kategorii) i zwraca listę sprzedawców do ręcznej decyzji (zakładka Kategorie). Twoja decyzja ma zawsze pierwszeństwo.
