import { motion } from 'motion/react';
import { useMemo } from 'react';
import { useUstawienia } from '../hooks/useUstawienia.ts';
import { obliczAlokacje } from '../lib/alokacja/obliczAlokacje.ts';
import { obliczTrendy } from '../lib/alokacja/obliczTrendy.ts';
import type { Konto, Transakcja } from '../lib/dane/typy.ts';
import { kwota } from '../lib/format/kwota.ts';
import type { ParametryKredytu } from '../lib/kredyt/typy.ts';

type Props = {
  transakcje: Transakcja[];
  konta: Konto[];
  miesiac: string;
  kredyt: ParametryKredytu;
  otworzRytual?: () => void;
};

export function AlokacjaWidok({ transakcje, konta, miesiac, kredyt, otworzRytual }: Props) {
  const { ustawienia } = useUstawienia();
  const celRetencji = Math.round(ustawienia.celRetencji * 100);
  const alokacja = useMemo(() => {
    // Część kapitałowa raty bazowej
    const r = (kredyt.oprocentowanieRoczne / 100) / 12;
    const odsetki = kredyt.pozostalyKapital * r;
    const rataKapitalowa = Math.max(0, kredyt.rataMiesieczna - odsetki);

    return obliczAlokacje(transakcje, konta, miesiac, rataKapitalowa);
  }, [transakcje, konta, miesiac, kredyt]);

  const trendy = useMemo(() => obliczTrendy(transakcje, konta, 4), [transakcje, konta]);

  const maxKwotaTrendu = useMemo(() => {
    return Math.max(...trendy.map((t) => Math.max(t.wplywy, t.wydatki)), 1);
  }, [trendy]);

  return (
    <div className="alokacja-widok">
      {/* 1. Wskaźnik Retencji Kapitału */}
      <section className="karta-modul retencja-karta">
        <div className="naglowek-sekcji">
          <div>
            <span className="etykieta-kicker">Wskaźnik Retencji Kapitału</span>
            <h2 className="retencja-liczba plus liczby">{alokacja.retencjaProcent}%</h2>
            <p className="cichy">Z każdego 1 000 zł zostawiasz w swoim majątku <b>{alokacja.retencjaProcent * 10} zł</b></p>
          </div>
        </div>

        <div className="retencja-pasek-kontener">
          <div className="pasek-postepu retencja-postep">
            <motion.div
              className="pasek-wypelnienie retencja-wypelnienie"
              style={{ width: `${alokacja.retencjaProcent}%` }}
              layout
            />
          </div>
          <div className="retencja-prog">
            <span>Twój cel: <b>min. {celRetencji}%</b></span>
            <span className={alokacja.retencjaProcent >= celRetencji ? 'plus' : 'cichy'}>
              {alokacja.retencjaProcent >= celRetencji ? 'Świetne tempo akumulacji!' : 'Warto zoptymalizować koszty bazy'}
            </span>
          </div>
        </div>
      </section>

      <div className="alokacja-kolumny">
        {/* 2. Podział na 3 Filary */}
        <section className="karta-modul filary-sekcja">
        <span className="etykieta-kicker">Alokacja Miesięczna · 3 Filary</span>
        <h3 className="tytul-sekcji">Gdzie płynie Twój kapitał?</h3>

        {/* Pozioma kreska alokacji */}
        <div className="filar-kreska">
          {alokacja.filary.map((f) => (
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
            <small className="cichy">Czysta wolna nadwyżka (Free Cash Flow w tym miesiącu)</small>
            <strong className="plus liczby">{kwota(alokacja.wolnaNadwyzka)}</strong>
          </div>
          {otworzRytual && (
            <button type="button" className="preset-przycisk aktywny" onClick={otworzRytual}>
              ⚡ Uruchom Rytuał Wypłaty
            </button>
          )}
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
                  <span className="slupki-retencja liczby">{tr.retencjaProcent}%</span>
                </div>
              );
            })}
          </div>

          <div className="legenda-wykresu">
            <span><i className="legenda-kropka wplywy" /> Wpływy</span>
            <span><i className="legenda-kropka wydatki" /> Wydatki</span>
            <span>Liczba na dole: <b>% Retencji</b></span>
          </div>
        </section>
      )}
      </div>
    </div>
  );
}
