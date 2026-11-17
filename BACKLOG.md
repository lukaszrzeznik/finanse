# Backlog finanse

Otwarte prace, od najważniejszych. Skończone znikają stąd w tym samym commicie (historia w Git).

## Produkt

- Rzeczywiste dane: uruchomić `bank-start` (Enable Banking) i po pierwszej synchronizacji usunąć dane testowe (`supabase/seed/usun-dane-testowe.sql`). Bank podłączamy na końcu.
- Pierwszy ekran „rano”: jedno zdanie o miesiącu i jeden następny ruch (rozdysponowanie nadwyżki: kredyt, inwestycje, bufor). Zob. pytanie do właściciela o sedno nadwyżki.
- Kreator pierwszego uruchomienia (przychód, stałe płatności, cel oszczędzania, kategorie).
- Profil B2B i profil kapitału do centrum sterowania („Pieniądze”) zamiast edycji w kafelkach i na ekranie Plan.
- Słowa kluczowe filarów (`lib/alokacja/slowaFilarow.ts`) edytowalne w aplikacji.
- Etykiety poziomów runway (`lib/executive/obliczRunway.ts`) i domyślny profil B2B jako ustawienia.

## Analiza i Start

- Klik w ruch kategorii w Analizie otwiera transakcje tej kategorii w wybranym okresie (dziś lista transakcji zna tylko wybrany miesiąc).
- Zakres analizy: własny przedział dat obok tygodnia, miesiąca i roku, jeśli okaże się potrzebny.

## Inżynieria

- Przełączyć ESLint na TypeScript 7, gdy `typescript-eslint` go wesprze (usunąć `typescript@~6.0` z katalogu głównego).
- Aplikacja iOS przez Capacitor na finał.
