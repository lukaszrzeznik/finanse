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
