# finanse PWA

React + Vite + TypeScript + Motion. Uruchomienie: `npm run dev` (http://127.0.0.1:5174/), build: `npm run build`.
Klucz publiczny Supabase: `.env.local` (wzór: `.env.example`). Tryb demo działa bez bazy.

## Zasady kodu
- **Wygląd z dwóch miejsc:** `src/styles/tokeny.css` (wartości: kolory, promienie, odstępy, szkło, czasy) i `src/styles/komponenty.css` (reguły, tylko `var(--token)`). Parametry ruchu w JS: `src/lib/ruch/ustawienia.ts`. W TSX nie ma stylów ani kolorów; wyjątki to tylko dane (`flexGrow` kreski kategorii) i przezroczystość tła szuflady związana z przeciąganiem.
- **Plik do 300 linii.**
- **Jedna funkcja (albo jeden komponent/hook) w pliku**, razem z typami w `typy.ts` obok.
- Dane z bazy są `unknown` i przechodzą przez strażniki (`supabase/functions/_shared/guardy.ts`), zero `any`.

## Układ
`lib/<temat>/<funkcja>.ts` (format, dane, analiza, kategorie, demo, klient, miesiac, ruch), `hooks/`, `ui/` (jeden komponent na plik), `styles/`.
Testy logiki: `node --test tests/analiza.test.ts` w katalogu głównym repo.

## Lokalne ekrany
`VITE_DEMO_PREVIEW=true` w lokalnym `.env.local` otwiera demo od razu przy uruchomieniu serwera deweloperskiego. Flaga nie działa w buildzie produkcyjnym i nie zmienia logowania ani uprawnień.
Nawigacja: `#start`, `#transakcje`, `#analiza`, `#plan`. Wybrany miesiąc jest wspólny; filtry historii są niezależne od wyboru konta na ekranie Start.

## Personalizacja i szybkie wpisy
Ustawienia pozwalają wybrać jasny, ciemny lub systemowy motyw oraz presety Liquid Glass, Ocean, Lawenda i Minimal. Kategorie ręcznych wydatków wybiera się bez wpisywania nazwy sklepu; ostatnie wpisy można powtórzyć jednym przyciskiem. Indywidualne kategorie są przechowywane w ustawieniach tej przeglądarki i nie są jeszcze synchronizowane między urządzeniami. Schemat bankowy i integracja Open Banking pozostają bez zmian.

## Kapitał i rozwój
Start pokazuje ujęty majątek netto w PLN i osobno przepływy wybranego miesiąca. Plan pozwala zapisać cel wpływów, rezerwę, proporcje alokacji i ręczne aktywa/zobowiązania poza saldami kont. Scenariusz jest prostym rachunkiem przy stałych założeniach, bez przewidywania zwrotów. Profil i wyceny są zapisywane lokalnie w tej przeglądarce. Demo zawiera fikcyjne wpływy25tys. zł w bieżącym miesiącu.

## Wdrożenie pod `/lukasz` (Vercel, bez logowania)
Konfiguracja: `../deploy/vercel-lukasz.json` (build do `dist/lukasz` z `VITE_BASE=/lukasz/` i `VITE_BEZ_LOGOWANIA=1`, przekierowanie `/` na `/lukasz/`). Wersja bez logowania startuje od razu w trybie demo na danych testowych, bez kontaktu z bazą i bez kluczy Supabase w buildzie.
Wdrażaj z katalogu głównego repo, ale z kopii **bez `.git`** (Vercel blokuje wdrożenia, gdy autor commitu nie należy do zespołu): `vercel deploy --prod --scope <zespół> --local-config deploy/vercel-lukasz.json` z podlinkowanym projektem `finanse-lukasz`.
Wersja z logowaniem: zbuduj bez `VITE_BEZ_LOGOWANIA` i podaj `VITE_SUPABASE_URL` oraz `VITE_SUPABASE_ANON_KEY` (publiczne).
Po aktualizacji service worker podmienia wersję dopiero przy drugim wejściu na stronę.
Dane testowe w bazie: `../supabase/seed/dane-testowe.sql`, usuwanie: `../supabase/seed/usun-dane-testowe.sql` (oznaczone "(demo)", osobna nieaktywna sesja bankowa, `bank-sync` ich nie dotyka).
