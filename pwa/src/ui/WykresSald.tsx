import { kwota } from '../lib/format/kwota.ts';
import type { PunktHistorii } from '../lib/historia/typy.ts';

const SZER = 400, WYS = 130, MARGINES = 8;
const dzienNaMs = (iso: string) => Date.parse(`${iso}T00:00:00Z`);

/** Linia łącznego salda w czasie (oś X proporcjonalna do dat). Odcinki z szacunkiem są przerywane. Dokładne wartości w tabeli dla czytników ekranu. */
export function WykresSald({ punkty }: { punkty: PunktHistorii[] }) {
  const pierwszy = punkty[0], ostatni = punkty.at(-1);
  if (!pierwszy || !ostatni) return null;
  const min = Math.min(...punkty.map((p) => p.saldo)), max = Math.max(...punkty.map((p) => p.saldo));
  const zakresY = max - min || 1, zakresX = dzienNaMs(ostatni.dzien) - dzienNaMs(pierwszy.dzien) || 1;
  const x = (p: PunktHistorii) => MARGINES + ((dzienNaMs(p.dzien) - dzienNaMs(pierwszy.dzien)) / zakresX) * (SZER - 2 * MARGINES);
  const y = (p: PunktHistorii) => MARGINES + (1 - (p.saldo - min) / zakresY) * (WYS - 2 * MARGINES);
  const odcinki = punkty.slice(1).map((p, i) => {
    const poprzedni = punkty[i];
    return poprzedni ? { klucz: p.dzien, szacunek: p.szacunek || poprzedni.szacunek, d: `M${x(poprzedni).toFixed(1)} ${y(poprzedni).toFixed(1)} L${x(p).toFixed(1)} ${y(p).toFixed(1)}` } : null;
  });
  return (
    <>
      <svg className="wykres-sald" viewBox={`0 0 ${SZER} ${WYS}`} role="img" aria-label="Łączne saldo kont w czasie">
        {[0, 1, 2].map((i) => <line key={i} x1={MARGINES} x2={SZER - MARGINES} y1={MARGINES + (i * (WYS - 2 * MARGINES)) / 2} y2={MARGINES + (i * (WYS - 2 * MARGINES)) / 2} className="linia-wykresu" />)}
        {odcinki.map((o) => o && <path key={o.klucz} d={o.d} className={o.szacunek ? 'linia-sald szacunek' : 'linia-sald'} />)}
        <circle cx={x(ostatni)} cy={y(ostatni)} r="3.5" className="kropka-sald" />
      </svg>
      <div className="sr-only">
        <table><caption>Łączne saldo kont w czasie</caption><thead><tr><th>Dzień</th><th>Saldo</th><th>Źródło</th></tr></thead>
          <tbody>{punkty.map((p) => <tr key={p.dzien}><th scope="row">{p.dzien}</th><td>{kwota(p.saldo)}</td><td>{p.szacunek ? 'szacunek' : 'odczyt'}</td></tr>)}</tbody></table>
      </div>
    </>
  );
}
