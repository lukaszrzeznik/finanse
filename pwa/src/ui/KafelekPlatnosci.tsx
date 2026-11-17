import type { Cykliczna } from '../lib/analiza/typy.ts';
import { sumaCyklicznych } from '../lib/analiza/sumaCyklicznych.ts';
import { kwota } from '../lib/format/kwota.ts';
import { nazwaKafelka } from '../lib/kafelki/nazwaKafelka.ts';
import { Nadchodzace } from './Nadchodzace.tsx';

type Props = { wkrotce: Cykliczna[]; cykliczne: Cykliczna[] };

/** Nadchodzące płatności oraz suma stałych płatności i subskrypcji (miesięcznie i rocznie). */
export function KafelekPlatnosci({ wkrotce, cykliczne }: Props) {
  const { miesiecznie, rocznie } = sumaCyklicznych(cykliczne);
  return (
    <div className="kafelek-kokpitu kafelek-platnosci">
      <span className="etykieta-kicker">{nazwaKafelka('platnosci')}</span>
      {wkrotce.length > 0 ? (
        <Nadchodzace lista={wkrotce} naglowek={false} />
      ) : (
        <p className="cichy pusto">Brak zaplanowanych płatności w najbliższych dniach</p>
      )}
      {miesiecznie > 0 && (
        <p className="cichy platnosci-suma">Subskrypcje i stałe płatności: <b className="liczby">{kwota(miesiecznie)}</b> / mies. · {kwota(rocznie)} rocznie</p>
      )}
    </div>
  );
}
