import type { Cykliczna } from '../lib/analiza/typy.ts';
import { nazwaKafelka } from '../lib/kafelki/nazwaKafelka.ts';
import { Nadchodzace } from './Nadchodzace.tsx';

export function KafelekPlatnosci({ wkrotce }: { wkrotce: Cykliczna[] }) {
  return (
    <div className="kafelek-kokpitu kafelek-platnosci">
      <span className="etykieta-kicker">{nazwaKafelka('platnosci')}</span>
      {wkrotce.length > 0 ? (
        <Nadchodzace lista={wkrotce} naglowek={false} />
      ) : (
        <p className="cichy pusto">Brak zaplanowanych płatności w najbliższych dniach</p>
      )}
    </div>
  );
}
