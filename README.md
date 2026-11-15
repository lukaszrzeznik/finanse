# finanse

Osobista aplikacja finansowa jednej osoby (właściciel: Łukasz Rzeźnik). Pobiera salda i transakcje z konta w Banku Millennium
przez **Enable Banking** (PSD2, tylko odczyt) i zapisuje je w **Supabase**. Strony prawne stoją na **Vercel**.

**Status: backend napisany i przetestowany lokalnie, jeszcze niewdrożony. Zacznij od [docs/PRZEKAZANIE.md](docs/PRZEKAZANIE.md).**

```
web/                     statyczne strony (start, polityka prywatności, regulamin), wdrażane na Vercel
supabase/migrations/     schemat bazy (ping, tabele bankowe, RLS)
supabase/functions/      funkcje Edge (Deno, TypeScript): bank-start, bank-callback, bank-sync, _shared
supabase/tests/audit.sql audyt uprawnień, po każdej migracji ma zwrócić 0 wierszy
tests/                   testy logiki (node:test), bez sieci i bez prawdziwych kluczy
docs/PRZEKAZANIE.md      stan prac, identyfikatory, lista sekretów, kroki do końca, pułapki
```

Testy: `npm test` (Node 24+, uruchamia TypeScript natywnie).
Zasady kodu: [AGENTS.md](AGENTS.md).
