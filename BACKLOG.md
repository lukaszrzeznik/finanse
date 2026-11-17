# Backlog finanse

Otwarte prace, od najważniejszych. Skończone znikają stąd w tym samym commicie (historia w Git).

## Produkt

- Zgoda bankowa wygasa ok. 13.05.2027 (odnowienie = ponowne logowanie w banku przez `bank-start`); dodać przypomnienie i alert, gdy w `bank_sync_log` brak wpisu `ok` przez 24 h.
- Starsza historia (sprzed 1.11.2026): ręczny import z pliku banku (klucz `csv:…`), granica ostra, żeby nie dublować danych z syncu.
- Transfery do osób (np. przelew na telefon) trafiają do "Inne": rozważyć osobną kategorię lub wykrywanie po wzorcu opisu.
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
