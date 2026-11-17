import type { Konto } from '../lib/dane/typy.ts';
import { nazwaKafelka } from '../lib/kafelki/nazwaKafelka.ts';
import { Konta } from './Konta.tsx';

type Props = { konta: Konto[]; wybrane: string | null; wybierz: (uid: string | null) => void };

export function KafelekRachunki({ konta, wybrane, wybierz }: Props) {
  return (
    <div className="kafelek-kokpitu kafelek-rachunki">
      <span className="etykieta-kicker">{nazwaKafelka('rachunki')}</span>
      <Konta konta={konta} wybrane={wybrane} wybierz={wybierz} />
    </div>
  );
}
