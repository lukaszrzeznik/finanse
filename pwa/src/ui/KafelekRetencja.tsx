import { useUstawienia } from '../hooks/useUstawienia.ts';
import { nazwaKafelka } from '../lib/kafelki/nazwaKafelka.ts';

type Props = {
  retencjaProcent: number;
};

export function KafelekRetencja({ retencjaProcent }: Props) {
  const { ustawienia } = useUstawienia();
  const cel = Math.round(ustawienia.celRetencji * 100);
  return (
    <article className="kafelek-kokpitu kafelek-retencja">
      <div className="kafelek-naglowek">
        <span className="etykieta-kicker">{nazwaKafelka('retencja')}</span>
        <span className="odznaka-drobna">Cel: <b>min. {cel}%</b></span>
      </div>

      <div className="kafelek-wartosc-grupa">
        <h3 className="kafelek-wartosc plus liczby">{retencjaProcent}%</h3>
        <span className="drobny-opis">dochodów zasila Twój majątek</span>
      </div>

      <div className="pasek-postepu">
        <div className="pasek-wypelnienie akcent" style={{ width: `${Math.min(100, retencjaProcent)}%` }} />
      </div>
    </article>
  );
}
