# finanse

Osobista aplikacja finansowa jednej osoby (właściciel: Łukasz Rzeźnik). Pobiera salda i transakcje z konta w Banku Millennium
przez **Enable Banking** (PSD2, tylko odczyt) i zapisuje je w **Supabase**. Strony prawne stoją na **Vercel**.

**Backend (Supabase, Enable Banking) jest wdrożony; aplikacja PWA z `pwa/` działa na Vercelu (`lukasz-finanse-app`) na prawdziwych danych z banku, synchronizacja 3 razy na dobę. Praca idzie na gałęzi `main`. Zacznij od [AGENTS.md](AGENTS.md), potem [docs/PRZEKAZANIE.md](docs/PRZEKAZANIE.md) i [BACKLOG.md](BACKLOG.md).**

```
pwa/                     aplikacja React + Vite + TypeScript (Start, Transakcje, Analiza, Plan), zob. pwa/README.md
web/                     statyczne strony (start, polityka prywatności, regulamin), wdrażane na Vercel
supabase/migrations/     schemat bazy (ping, tabele bankowe, RLS)
supabase/functions/      funkcje Edge (Deno, TypeScript): bank-start, bank-callback, bank-sync, _shared
supabase/tests/audit.sql audyt uprawnień, po każdej migracji ma zwrócić 0 wierszy
tests/                   testy logiki (node:test), bez sieci i bez prawdziwych kluczy
docs/PRZEKAZANIE.md      stan prac, identyfikatory, lista sekretów, kroki do końca, pułapki
```

Testy: `npm test` (Node 24+, uruchamia TypeScript natywnie).
Zasady kodu: [AGENTS.md](AGENTS.md).
