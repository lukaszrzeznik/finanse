import { kwota } from '../lib/format/kwota.ts';
import type { PunktSerii } from '../lib/okres/typy.ts';

const WYSOKOSC = 125;
const SZEROKOSC = 400;

/** Słupki wpływów i wydatków kolejnych okresów; trwający okres jest przyciemniony. Dokładne kwoty w tabeli dla czytników ekranu. */
export function WykresOkresow({ seria }: { seria: PunktSerii[] }) {
  const maksimum = Math.max(1, ...seria.flatMap((p) => [p.wplywy, p.wydatki]));
  const krok = SZEROKOSC / Math.max(1, seria.length);
  const szerokosc = Math.min(22, krok / 2.6);
  return (
    <>
      <svg className="wykres-miesiecy" viewBox="0 0 420 190" role="img" aria-label="Wpływy i wydatki w kolejnych okresach">
        {[0, 1, 2, 3].map((i) => <line key={i} x1="8" x2="412" y1={18 + i * 44} y2={18 + i * 44} className="linia-wykresu" />)}
        {seria.map((p, i) => {
          const x = 10 + i * krok + krok / 2;
          const wp = (p.wplywy / maksimum) * WYSOKOSC, wy = (p.wydatki / maksimum) * WYSOKOSC;
          return (
            <g key={p.okres.od} className={p.niepelny ? 'okres-niepelny' : undefined}>
              <rect className="slupek-wplywy" x={x - szerokosc - 1} y={150 - wp} width={szerokosc} height={wp} rx="4" />
              <rect className="slupek-wydatki" x={x + 1} y={150 - wy} width={szerokosc} height={wy} rx="4" />
              <text x={x} y="176" textAnchor="middle">{p.etykieta}</text>
            </g>
          );
        })}
      </svg>
      <div className="legenda"><span><i className="znacznik-wplywy" />Wpływy</span><span><i className="znacznik-wydatki" />Wydatki</span></div>
      <div className="sr-only">      <table><caption>Wpływy i wydatki w kolejnych okresach</caption><thead><tr><th>Okres</th><th>Wpływy</th><th>Wydatki</th></tr></thead>
        <tbody>{seria.map((p) => <tr key={p.okres.od}><th scope="row">{p.etykieta}</th><td>{kwota(p.wplywy)}</td><td>{kwota(p.wydatki)}</td></tr>)}</tbody></table></div>
    </>
  );
}
