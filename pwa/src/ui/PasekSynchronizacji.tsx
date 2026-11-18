import { useTeraz } from '../hooks/useTeraz.ts';
import { opisStanu } from '../lib/synchronizacja/opisStanu.ts';
import type { StanSynchronizacji } from '../lib/synchronizacja/typy.ts';

/** Cienki pasek stanu zgrywania z banku: kiedy ostatnio, kiedy następne i ostrzeżenia (zgoda wygasa, dane nieaktualne). */
type Props = { stan: StanSynchronizacji; zawsze: boolean };

/** `zawsze`: pokaż też, gdy wszystko jest w porządku (na Starcie); na innych ekranach pasek odzywa się tylko przy ostrzeżeniu. */
export function PasekSynchronizacji({ stan, zawsze }: Props) {
  const opis = opisStanu(stan, useTeraz());
  if (opis.poziom === 'ok' && !zawsze) return null;
  return (
    <section className={`synchronizacja poziom-${opis.poziom}`} aria-label="Stan synchronizacji z bankiem">
      <p className="synchronizacja-tekst"><i className="synchronizacja-kropka" aria-hidden="true" />{opis.tekst}</p>
      {opis.ostrzezenie && <p className="synchronizacja-ostrzezenie" role={opis.poziom === 'blad' ? 'alert' : 'status'}>{opis.ostrzezenie}</p>}
    </section>
  );
}
