import { Rozwiniecie } from './Rozwiniecie.tsx';
import { useState } from 'react';
import { kwota } from '../lib/format/kwota.ts';
import type { IdGrupy } from '../lib/kategorie/typy.ts';
import type { WierszGrupy } from '../lib/kategorie/wgGrup.ts';
import type { WierszKategoriiOkresu } from '../lib/okres/kategorieOkresu.ts';
import { OdznakaZmiany } from './OdznakaZmiany.tsx';

type Props = { grupy: WierszGrupy<WierszKategoriiOkresu>[]; etykietaOkresu: string };

/** Szeroki pogląd wydatków okresu według grup głównych ze zmianą względem poprzedniego okresu; grupa rozwija się do podkategorii (transakcje kategorii otwierasz ze Startu, gdzie okres to wybrany miesiąc). */
export function WydatkiWgKategorii({ grupy, etykietaOkresu }: Props) {
  const [bezRuchu, ustawBezRuchu] = useState(false);
  const [otwarte, ustawOtwarte] = useState<IdGrupy[]>([]);
  const przelacz = (id: IdGrupy) => ustawOtwarte((o) => (o.includes(id) ? o.filter((x) => x !== id) : [...o, id]));
  const razem = grupy.reduce((s, g) => s + g.suma, 0);
  return (
    <section className="panel" aria-label="Wydatki według kategorii">
      <h2>Wydatki według kategorii</h2>
      <p className="cichy">{etykietaOkresu}{grupy.length > 0 ? ` · razem ${kwota(razem)}` : ''}. Dotknij grupy, żeby zobaczyć, z czego się składa.</p>
      {grupy.length === 0 ? (
        <div className="pusty-stan"><b>Brak wydatków w tym okresie</b></div>
      ) : (
        <ul className="sekcje-lista">
          {grupy.map((g) => {
            const rozwinieta = otwarte.includes(g.grupa);
            return (
              <li key={g.grupa}>
                <button type="button" className="kat-okresu-wiersz" aria-expanded={rozwinieta} onClick={(e) => { ustawBezRuchu(e.detail === 0); przelacz(g.grupa); }}>
                  <span className="kat-okresu-nazwa">{g.nazwa} <span className="kategoria-strzalka" aria-hidden="true">▸</span></span>
                  <span className="kwota liczby">{kwota(g.suma)}</span>
                  <span className="kat-okresu-pasek" aria-hidden="true"><i style={{ width: `${g.suma > 0 ? Math.max(2, Math.round(g.udzial * 100)) : 0}%` }} /></span>
                  <span className="kat-okresu-meta"><small className="cichy">{Math.round(g.udzial * 100)}%</small><OdznakaZmiany wartosc={g.procent} etykieta="" zlyWzrost /></span>
                </button>
                <Rozwiniecie otwarte={rozwinieta} bezRuchu={bezRuchu}>
                  <ul className="podkategorie">
                    {g.pozycje.map((p) => (
                      <li key={p.kategoria} className="kat-okresu-wiersz podkategoria">
                        <span className="kat-okresu-nazwa">{p.nazwa}</span>
                        <span className="kwota liczby">{kwota(p.suma)}</span>
                        <span className="kat-okresu-meta"><small className="cichy">{Math.round(g.suma > 0 ? (p.suma / g.suma) * 100 : 0)}% grupy</small><OdznakaZmiany wartosc={p.procent} etykieta="" zlyWzrost /></span>
                      </li>
                    ))}
                  </ul>
                </Rozwiniecie>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
