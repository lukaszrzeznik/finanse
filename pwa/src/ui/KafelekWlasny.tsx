import { kwota } from '../lib/format/kwota.ts';
import type { WlasnyKafelek } from '../lib/kafelki/typy.ts';

type Props = {
  kafelek: WlasnyKafelek;
  usun: () => void;
};

export function KafelekWlasny({ kafelek, usun }: Props) {
  const procent =
    kafelek.rodzaj === 'cel' && kafelek.wartoscDocelowa && kafelek.wartoscDocelowa > 0
      ? Math.min(100, Math.round(((kafelek.wartoscAktualna ?? 0) / kafelek.wartoscDocelowa) * 100))
      : null;

  return (
    <article className={`kafelek-kokpitu kafelek-wlasny rodzaj-${kafelek.rodzaj}`}>
      <div className="kafelek-naglowek">
        <span className="etykieta-kicker">
          {kafelek.rodzaj === 'cel' ? 'Cel Finansowy' : kafelek.rodzaj === 'aktywo' ? 'Własne Aktywo' : 'Notatka'}
        </span>
        <button type="button" className="link drobny minus" onClick={usun} title="Usuń kafelek">Usuń</button>
      </div>

      <h4 className="kafelek-tytul">{kafelek.tytul}</h4>

      {kafelek.rodzaj === 'cel' && (
        <>
          <div className="kafelek-wartosc-grupa">
            <h3 className="kafelek-wartosc liczby">{kwota(kafelek.wartoscAktualna ?? 0)}</h3>
            <span className="odznaka-drobna">z {kwota(kafelek.wartoscDocelowa ?? 0)} ({procent}%)</span>
          </div>
          {procent !== null && (
            <div className="pasek-postepu">
              <div className="pasek-wypelnienie akcent" style={{ width: `${procent}%` }} />
            </div>
          )}
        </>
      )}

      {kafelek.rodzaj === 'aktywo' && (
        <h3 className="kafelek-wartosc plus liczby">{kwota(kafelek.wartoscAktualna ?? 0)}</h3>
      )}

      {kafelek.rodzaj === 'notatka' && kafelek.tekst && (
        <p className="kafelek-tekst-notatki">{kafelek.tekst}</p>
      )}

      {kafelek.podtytul && <p className="cichy">{kafelek.podtytul}</p>}
    </article>
  );
}
