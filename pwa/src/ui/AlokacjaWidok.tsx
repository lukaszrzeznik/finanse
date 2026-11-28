import { useMemo } from 'react';
import { KartaStopyOszczedzania } from './KartaStopyOszczedzania.tsx';
import { obliczAlokacje } from '../lib/alokacja/obliczAlokacje.ts';
import { obliczTrendy } from '../lib/alokacja/obliczTrendy.ts';
import type { Konto, Transakcja } from '../lib/dane/typy.ts';
import { kwota } from '../lib/format/kwota.ts';

type Props = {
  transakcje: Transakcja[];
  konta: Konto[];
  miesiac: string;
};

export function AlokacjaWidok({ transakcje, konta, miesiac }: Props) {
  const alokacja = useMemo(() => obliczAlokacje(transakcje, konta, miesiac), [transakcje, konta, miesiac]);

  const trendy = useMemo(() => obliczTrendy(transakcje, konta, 4), [transakcje, konta]);

  const maxKwotaTrendu = useMemo(() => {
    return Math.max(...trendy.map((t) => Math.max(t.wplywy, t.wydatki)), 1);
  }, [trendy]);

  return (
    <div className="alokacja-widok">
      <KartaStopyOszczedzania transakcje={transakcje} konta={konta} miesiac={miesiac} />

      <div className="alokacja-kolumny">
        {/* 2. Podział na 3 Filary */}
        <section className="karta-modul filary-sekcja">
        <span className="etykieta-kicker">Alokacja Miesięczna · 3 Filary</span>
        <h3 className="tytul-sekcji">Gdzie płynie Twój kapitał?</h3>

        {/* Pozioma kreska alokacji */}
        <div className="filar-kreska">
          {alokacja.filary.filter((f) => f.udzial > 0).map((f) => (
            <div
              key={f.id}
              className={`filar-czesc ${f.id}`}
              style={{ flexGrow: Math.max(0.05, f.udzial) }}
              title={`${f.nazwa}: ${kwota(f.kwota)} (${Math.round(f.udzial * 100)}%)`}
            />
          ))}
        </div>

        <div className="filary-lista">
          {alokacja.filary.map((f) => (
            <div key={f.id} className="filar-kafel">
              <div className="filar-naglowek">
                <span className={`filar-kropka ${f.id}`} />
                <span className="filar-nazwa">{f.nazwa}</span>
                <b className="liczby filar-kwota">{kwota(f.kwota)}</b>
              </div>
              <div className="filar-stopka">
                <small className="cichy">{f.opis}</small>
                <small className="liczby">{Math.round(f.udzial * 100)}% wydatków</small>
              </div>
            </div>
          ))}
        </div>

        <div className="nadwyzka-kafel">
          <div>
            <small className="cichy">Czysta wolna nadwyżka w tym miesiącu</small>
            <strong className="plus liczby">{kwota(alokacja.wolnaNadwyzka)}</strong>
          </div>
        </div>
      </section>

      {/* 3. Wykresy Słupkowe Trendów Miesięcznych */}
      {trendy.length > 0 && (
        <section className="karta-modul">
          <span className="etykieta-kicker">Wykres Trendów · Ostatnie Miesiące</span>
          <h3 className="tytul-sekcji">Dynamika Wpływów vs Kosztów</h3>

          <div className="wykres-slupkowy">
            {trendy.map((tr) => {
              const wysWplyw = Math.max(12, Math.round((tr.wplywy / maxKwotaTrendu) * 120));
              const wysWydatek = Math.max(12, Math.round((tr.wydatki / maxKwotaTrendu) * 120));

              return (
                <div key={tr.miesiac} className="slupki-kolumna">
                  <div className="slupki-para">
                    <div className="slupek wplywy" style={{ height: `${wysWplyw}px` }} title={`Wpływy: ${kwota(tr.wplywy)}`}>
                      <span className="slupek-kwota">{Math.round(tr.wplywy / 1000)}k</span>
                    </div>
                    <div className="slupek wydatki" style={{ height: `${wysWydatek}px` }} title={`Wydatki: ${kwota(tr.wydatki)}`}>
                      <span className="slupek-kwota">{Math.round(tr.wydatki / 1000)}k</span>
                    </div>
                  </div>
                  <span className="slupki-etykieta">{tr.etykieta}</span>
                  <span className="slupki-stopa liczby">{tr.stopaOszczedzania === null ? '—' : `${Math.round(tr.stopaOszczedzania)}%`}</span>
                </div>
              );
            })}
          </div>

          <div className="legenda-wykresu">
            <span><i className="legenda-kropka wplywy" /> Wpływy</span>
            <span><i className="legenda-kropka wydatki" /> Wydatki</span>
            <span>Liczba na dole: <b>% oszczędzania</b></span>
          </div>
        </section>
      )}
      </div>
    </div>
  );
}
