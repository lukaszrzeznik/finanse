# Zasady dla programistów i agentów

1. **Tylko TypeScript** (funkcje Edge w Deno, testy w Node). Zero JavaScriptu i Pythona w kodzie aplikacji.
2. **Zero `any`**, ani jawnego, ani ukrytego. Dane z zewnątrz (JSON z banku, wiersze z bazy) są `unknown` i przechodzą przez strażników z `supabase/functions/_shared/guardy.ts`.
3. **Jeden plik = jedna odpowiedzialność**, do 200 linii (testy do 300).
4. **Sekrety nigdy w repo**, w logach ani w odpowiedziach API: klucz prywatny Enable Banking, `service_role`, hasło bazy, tokeny, `ADMIN_TOKEN`. Wzór zmiennych: `.env.example`.
5. **Baza**: każda tabela w `public` ma RLS. Zmiana schematu = nowa migracja (nie edytuj wgranych). Po migracji uruchom `supabase/tests/audit.sql` (0 wierszy). Wyjątek: funkcja `public.ping()` (anon, służy do utrzymania projektu przy życiu).
6. **Bank**: tylko odczyt kont (Account Information). Limit PSD2 bez udziału użytkownika to 4 odczyty na dobę na konto, pilnowany w `bank-sync`. Nie obchodź go.
7. Zmiany wykraczające poza zadanie (wygląd, teksty, zakres) najpierw uzgodnij z właścicielem.
