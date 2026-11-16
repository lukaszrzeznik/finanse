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

## Wdrożenie pod `/lukasz` (Vercel, bez logowania)
Konfiguracja: `../deploy/vercel-lukasz.json` (build do `dist/lukasz`, przekierowanie `/` na `/lukasz/`). Wdrażaj z katalogu głównego repo, ale z kopii **bez `.git`** (Vercel blokuje wdrożenia, gdy autor commitu nie należy do zespołu):

`VITE_BASE=/lukasz/` ustawia ścieżkę, `VITE_BEZ_LOGOWANIA=1` startuje od razu w trybie demo na danych testowych, bez kontaktu z bazą (bez kluczy Supabase w buildzie).
Wersja z logowaniem: pomiń `VITE_BEZ_LOGOWANIA` i podaj `VITE_SUPABASE_URL` oraz `VITE_SUPABASE_ANON_KEY` (publiczne).
Po aktualizacji service worker podmienia wersję przy drugim wejściu na stronę.
Dane testowe w bazie: `../supabase/seed/dane-testowe.sql`, usuwanie: `../supabase/seed/usun-dane-testowe.sql`.
