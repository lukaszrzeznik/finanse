import { MAX_CEL_OSZCZEDZANIA } from '../lib/naDzis/stale.ts';
import { Suwak } from './Suwak.tsx';

type Props = { cel: number; zmien: (cel: number) => void };

/** Szuflada kafelka "Na dziś": jedyne pokrętło, które naprawdę zmienia dzienny limit. */
export function UstawieniaNaDzis({ cel, zmien }: Props) {
  return (
    <div className="formularz">
      <p className="cichy">Ile przychodu odkładasz co miesiąc. Reszta, po opłatach stałych i tym, co już wydano, jest dzielona na pozostałe dni.</p>
      <Suwak etykieta="Cel oszczędzania" wartosc={cel} max={MAX_CEL_OSZCZEDZANIA} zmien={zmien} />
    </div>
  );
}
