import type { Konto, Transakcja } from '../lib/dane/typy.ts';
import { nazwaKafelka } from '../lib/kafelki/nazwaKafelka.ts';
import { Lista } from './Lista.tsx';

type Props = { ostatnie: Transakcja[]; konta: Konto[]; otworz: (t: Transakcja) => void; wszystkie: () => void };

export function KafelekTransakcje({ ostatnie, konta, otworz, wszystkie }: Props) {
  return (
    <div className="kafelek-kokpitu kafelek-transakcje">
      <div className="kafelek-naglowek">
        <span className="etykieta-kicker">{nazwaKafelka('transakcje')}</span>
        <button type="button" className="link drobny" onClick={wszystkie}>Wszystkie transakcje ›</button>
      </div>
      <Lista lista={ostatnie.slice(0, 4)} konta={konta} otworz={otworz} />
    </div>
  );
}
