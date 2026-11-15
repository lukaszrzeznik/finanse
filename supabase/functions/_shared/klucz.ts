// Stabilny klucz transakcji do deduplikacji. Gdy bank nie podaje entry_reference, liczymy skrót z pól;
// identyczne transakcje w jednej partii dostają kolejne numery (kolejność odpowiedzi banku jest stała).
import type { Transakcja } from './eb-typy.ts';

async function sha256hex(s: string): Promise<string> {
  const buf = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
  return Array.from(buf, (b) => b.toString(16).padStart(2, '0')).join('');
}

export async function nadajKlucze(transakcje: Transakcja[]): Promise<Array<Transakcja & { klucz: string }>> {
  const licznik = new Map<string, number>();
  const wynik: Array<Transakcja & { klucz: string }> = [];
  for (const t of transakcje) {
    if (t.klucz !== null) {
      wynik.push({ ...t, klucz: `ref:${t.klucz}` });
      continue;
    }
    const skrot = (await sha256hex(`${t.data}|${t.kwota.toFixed(2)}|${t.waluta}|${t.kontrahent ?? ''}|${t.opis ?? ''}`)).slice(0, 32);
    const n = licznik.get(skrot) ?? 0;
    licznik.set(skrot, n + 1);
    wynik.push({ ...t, klucz: `h:${skrot}:${String(n)}` });
  }
  return wynik;
}
