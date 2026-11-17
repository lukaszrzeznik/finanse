import type { Migawka, PunktHistorii } from './typy.ts';

/**
 * Łączne saldo w kolejnych dniach, w których coś zapisano. Konto bez wpisu w danym dniu trzyma ostatnią znaną wartość;
 * konto wchodzi do sumy dopiero od swojego pierwszego wpisu. Tylko jedna waluta (nie sumujemy różnych walut).
 */
export function serieSald(migawki: Migawka[], waluta: string): PunktHistorii[] {
  const wWalucie = migawki.filter((m) => m.waluta === waluta).sort((a, b) => a.dzien.localeCompare(b.dzien));
  const ostatnie = new Map<string, Migawka>();
  const wynik: PunktHistorii[] = [];
  for (let i = 0; i < wWalucie.length; i++) {
    const m = wWalucie[i];
    if (!m) continue;
    ostatnie.set(m.kontoUid, m);
    if (wWalucie[i + 1]?.dzien === m.dzien) continue; // zamknij dzień dopiero po ostatnim wpisie tego dnia
    let suma = 0, szacunek = false;
    for (const o of ostatnie.values()) { suma += Math.round(o.saldo * 100); szacunek ||= o.zrodlo === 'odtworzone'; }
    wynik.push({ dzien: m.dzien, saldo: suma / 100, szacunek });
  }
  return wynik;
}
