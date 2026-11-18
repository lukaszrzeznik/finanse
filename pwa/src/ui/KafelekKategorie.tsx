import { Rozwiniecie } from './Rozwiniecie.tsx';
import { useState } from 'react';
import { kwota } from '../lib/format/kwota.ts';
import { nazwaKafelka } from '../lib/kafelki/nazwaKafelka.ts';
import { grupujKategorie } from '../lib/kategorie/grupujKategorie.ts';
import type { IdGrupy, IdKategorii, WierszKategorii } from '../lib/kategorie/typy.ts';
import type { WierszGrupy } from '../lib/kategorie/wgGrup.ts';
import { KolowyWykres } from './KolowyWykres.tsx';

const LICZBA_KOLOROW = 8;

type Props = { grupy: WierszGrupy<WierszKategorii>[]; otworz: (kategoria: IdKategorii) => void };

/** Wydatki miesiąca według grup głównych: wykres kołowy i lista; dotknięcie grupy rozwija jej podkategorie (np. Zdrowie: Sport, Apteka), dotknięcie podkategorii otwiera jej transakcje. */
export function KafelekKategorie({ grupy, otworz }: Props) {
  const [bezRuchu, ustawBezRuchu] = useState(false);
  const [otwarte, ustawOtwarte] = useState<IdGrupy[]>([]);
  const przelacz = (id: IdGrupy) => ustawOtwarte((o) => (o.includes(id) ? o.filter((x) => x !== id) : [...o, id]));
  const wKole = grupujKategorie(grupy.map((g): WierszKategorii => ({ kategoria: g.grupa, nazwa: g.nazwa, suma: g.suma, udzial: g.udzial })));
  const razem = grupy.reduce((s, g) => s + g.suma, 0);
  const najwieksza = Math.max(0, ...grupy.map((g) => g.suma));
  const numerKoloru = (i: number) => (Math.min(i, wKole.length - 1) % LICZBA_KOLOROW) + 1;
  return (
    <article className="kafelek-kokpitu kafelek-kategorie">
      <div className="kafelek-naglowek"><span className="etykieta-kicker">{nazwaKafelka('kategorie')}</span></div>
      {grupy.length === 0 ? (
        <p className="cichy pusto">Brak wydatków w tym miesiącu.</p>
      ) : (
        <div className="kategorie-uklad">
          <KolowyWykres wiersze={wKole} razem={razem} />
          <ul className="kategorie-legenda">
            {grupy.map((g, i) => {
              const rozwinieta = otwarte.includes(g.grupa);
              return (
                <li key={g.grupa}>
                  <button type="button" className="kategoria-wiersz kategoria-grupa" aria-expanded={rozwinieta} onClick={(e) => { ustawBezRuchu(e.detail === 0); przelacz(g.grupa); }}>
                    <span className={`kropka-kategorii kat-${numerKoloru(i)}`} aria-hidden="true" />
                    <span className="kategoria-nazwa">{g.nazwa}</span>
                    <span className="kategoria-kwota liczby">{kwota(g.suma)}</span>
                    <span className={`kategoria-pasek kat-${numerKoloru(i)}`} aria-hidden="true"><i style={{ width: `${najwieksza > 0 ? Math.max(3, Math.round((g.suma / najwieksza) * 100)) : 0}%` }} /></span>
                    <small className="cichy kategoria-procent">{Math.round(g.udzial * 100)}%</small>
                    <span className="kategoria-strzalka" aria-hidden="true">▸</span>
                  </button>
                  <Rozwiniecie otwarte={rozwinieta} bezRuchu={bezRuchu}>
                    <ul className="podkategorie">
                      {g.pozycje.map((p) => (
                        <li key={p.kategoria}>
                          <button type="button" className="kategoria-wiersz podkategoria" onClick={() => otworz(p.kategoria)} aria-label={`Transakcje: ${p.nazwa}`}>
                            <span className="kategoria-nazwa">{p.nazwa}</span>
                            <span className="kategoria-kwota liczby">{kwota(p.suma)}</span>
                            <small className="cichy kategoria-procent">{Math.round(g.suma > 0 ? (p.suma / g.suma) * 100 : 0)}%</small>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </Rozwiniecie>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </article>
  );
}
