// Żywe tło aplikacji: poświaty, linie przepływu, ziarno, winieta. Wygląd w tokeny.css (--aura-*, --ziarno...) i komponenty.css (.ambient).
import { liniePrzeplywu } from '../lib/tlo/liniePrzeplywu.ts';

const LINIE = liniePrzeplywu();

export function Tlo() {
  return (
    <div className="ambient" aria-hidden="true">
      <i className="aura aura-a" /><i className="aura aura-b" /><i className="aura aura-c" />
      <svg className="linie" viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice" fill="none">
        {LINIE.map((d) => <path key={d} d={d} />)}
      </svg>
      <i className="ziarno" /><i className="winieta" />
    </div>
  );
}
