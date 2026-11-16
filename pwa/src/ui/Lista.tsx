import { useUstawienia } from '../hooks/useUstawienia.ts';
import { useMemo } from 'react';
import { czyWlasny } from '../lib/analiza/czyWlasny.ts';
import { czyReczna } from '../lib/gotowka/czyReczna.ts';
import type { Konto, Transakcja } from '../lib/dane/typy.ts';
import { dzienDlugi } from '../lib/format/dzienDlugi.ts';
import { kwota } from '../lib/format/kwota.ts';
import { PustaLista } from './PustaLista.tsx';

type Props = { lista: Transakcja[]; konta: Konto[]; otworz: (t: Transakcja) => void };

export function Lista({ lista, konta, otworz }: Props) {
  const { ustawienia } = useUstawienia();
  const grupy = useMemo(() => {
    const m = new Map<string, Transakcja[]>();
    for (const t of [...lista].sort((a, b) => b.data.localeCompare(a.data))) m.set(t.data, [...(m.get(t.data) ?? []), t]);
    return [...m.entries()];
  }, [lista]);

  if (grupy.length === 0) return <PustaLista />;
  return (
    <div>
      {grupy.map(([dzien, wiersze]) => (
        <section key={dzien}>
          <h3 className="dzien">{dzienDlugi(dzien)}</h3>
          <ul className="grupa">
            {wiersze.map((t) => {
              const wlasny = czyWlasny(t, konta);
              return (
                <li key={t.id}>
                  <button type="button" className="wiersz" onClick={() => otworz(t)}>
                    <span className="awatar" aria-hidden="true">{(t.kontrahent || '?').slice(0, 1).toUpperCase()}</span>
                    <span className="opis"><b>{t.kontrahent || ustawienia.kategorie.find(k=>k.id===t.kategoriaId)?.nazwa || 'Transakcja'}</b><small>{wlasny ? 'Przelew własny' : czyReczna(t) ? `Gotówka${t.opis ? ` · ${t.opis}` : ''}` : t.opis}</small></span>
                    <span className={wlasny || t.kwota < 0 ? 'kwota liczby' : 'kwota plus liczby'}>{t.kwota > 0 ? '+' : ''}{kwota(t.kwota,konta.find(k=>k.uid===t.kontoUid)?.waluta ?? 'PLN')}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
