import { motion } from 'motion/react';
import { useMemo, useState, type ReactNode } from 'react';
import { kwota } from '../lib/format/kwota.ts';
import { sformatujCzas } from '../lib/format/sformatujCzas.ts';
import { czyPustyKredyt } from '../lib/kredyt/czyPustyKredyt.ts';
import { obliczLtv } from '../lib/kredyt/obliczLtv.ts';
import { DOMYSLNA_NADPLATA, PRESETY_NADPLAT } from '../lib/kredyt/stale.ts';
import { symulujNadplate } from '../lib/kredyt/symulujNadplate.ts';
import type { OpcjeNadplaty, ParametryKredytu, TypNadplaty } from '../lib/kredyt/typy.ts';
import { Segmenty } from './Segmenty.tsx';
import { KamienieMiloweKredytu } from './KamienieMiloweKredytu.tsx';

type Props = {
  kredyt: ParametryKredytu;
  otworzEdycje: () => void;
  arbitraz?: ReactNode;
};

export function KredytWidok({ kredyt, otworzEdycje, arbitraz }: Props) {
  const [opcje, setOpcje] = useState<OpcjeNadplaty>(DOMYSLNA_NADPLATA);

  const ltv = useMemo(
    () => obliczLtv(kredyt.pozostalyKapital, kredyt.wartoscNieruchomosci),
    [kredyt.pozostalyKapital, kredyt.wartoscNieruchomosci],
  );

  const wynik = useMemo(() => symulujNadplate(kredyt, opcje), [kredyt, opcje]);

  const zmienMiesiecznie = (wartosc: number) => {
    setOpcje((prev) => ({ ...prev, miesiecznie: Math.max(0, wartosc) }));
  };

  const zmienStrategie = (strategia: TypNadplaty) => {
    setOpcje((prev) => ({ ...prev, strategia }));
  };

  if (czyPustyKredyt(kredyt)) {
    return (
      <section className="karta-modul pusty-stan">
        <span className="etykieta-kicker">Kredyt hipoteczny</span>
        <p><b>Nie dodano kredytu</b></p>
        <small>Wpisz saldo, oprocentowanie i ratę, a pokażemy LTV, kalkulator nadpłat i kamienie milowe.</small>
        <button type="button" className="glowny" onClick={otworzEdycje}>Dodaj kredyt</button>
      </section>
    );
  }

  return (
    <div className="kredyt-widok">
      <div className="kredyt-top-kolumny">
        {/* 1. Główne metryki długu i majątku */}
        <section className="karta-modul">
          <div className="naglowek-sekcji">
            <div>
              <span className="etykieta-kicker">Kredyt Hipoteczny & Nieruchomość</span>
              <h2 className="tytul-duzy liczby">{kwota(kredyt.pozostalyKapital)}</h2>
              <p className="cichy">Pozostały kapitał do spłaty</p>
            </div>
            <button type="button" className="link" onClick={otworzEdycje}>Edytuj dane</button>
          </div>

          {/* Pasek kapitału własnego vs długu (LTV) */}
          <div className="ltv-sekcja">
            <div className="pasek-postepu">
              <motion.div
                className="pasek-wypelnienie akcent"
                style={{ width: `${ltv.udzialWlasnyProcent}%` }}
                layout
              />
            </div>
            <div className="ltv-liczby">
              <span>Twój kapitał w mieszkaniu: <b className="plus liczby">{kwota(ltv.kapitalWlasny)}</b> ({ltv.udzialWlasnyProcent}%)</span>
              <span>Wskaźnik LTV: <b className="liczby">{ltv.ltv}%</b></span>
            </div>
          </div>

          <div className="metryki-siatka">
            <div className="metryka-kafel">
              <small>Wartość nieruchomości</small>
              <b className="liczby">{kwota(kredyt.wartoscNieruchomosci)}</b>
            </div>
            <div className="metryka-kafel">
              <small>Rata bieżąca</small>
              <b className="liczby">{kwota(kredyt.rataMiesieczna)}</b>
              <span className="drobny-opis">Kapitał: <span className="plus">{kwota(wynik.kapitalPierwszejRaty)}</span> · Odsetki: <span className="minus">{kwota(wynik.odsetkiPierwszejRaty)}</span></span>
            </div>
            <div className="metryka-kafel">
              <small>Oprocentowanie</small>
              <b className="liczby">{kredyt.oprocentowanieRoczne}%</b>
              <span className="drobny-opis">Pozostało: {Math.floor(kredyt.pozostaloMiesiecy / 12)} lat i {kredyt.pozostaloMiesiecy % 12} mies.</span>
            </div>
          </div>
        </section>
        {arbitraz}
      </div>

      <div className="kredyt-kolumny">
        {/* 2. Symulator Nadpłat (Mortgage Destroyer) */}
        <section className="karta-modul symulator">
        <div className="naglowek-sekcji">
          <div>
            <span className="etykieta-kicker ogien">Kalkulator Nadpłat · Akcelerator</span>
            <h3>Ile zyskasz dzięki nadpłatom?</h3>
          </div>
        </div>

        <div className="presety-nadplat">
          {PRESETY_NADPLAT.map((kw) => (
            <button
              key={kw}
              type="button"
              className={`preset-przycisk ${opcje.miesiecznie === kw ? 'aktywny' : ''}`}
              onClick={() => zmienMiesiecznie(kw)}
            >
              +{kwota(kw)}/msc
            </button>
          ))}
        </div>

        <div className="pole-kwoty-nadplaty">
          <label>
            <span>Własna nadpłata miesięczna:</span>
            <div className="input-z-waluta">
              <input
                type="number"
                step="500"
                min="0"
                value={opcje.miesiecznie || ''}
                placeholder="0"
                onChange={(e) => zmienMiesiecznie(Number.parseFloat(e.target.value) || 0)}
              />
              <span className="waluta">PLN / msc</span>
            </div>
          </label>
        </div>

        <div className="wybor-strategii">
          <span className="cichy">Cel nadpłacania:</span>
          <Segmenty
            etykieta="Strategia nadpłaty"
            opcje={[
              ['skrocenie_okresu', 'Skrócenie okresu (Max zysk)'],
              ['obnizenie_raty', 'Obniżenie miesięcznej raty'],
            ]}
            wartosc={opcje.strategia}
            zmien={zmienStrategie}
          />
        </div>

        {/* Wyniki symulacji */}
        <div className="wyniki-symulacji">
          <div className="wynik-glowny">
            <small>Oszczędzasz na czystych odsetkach dla banku</small>
            <strong className="plus liczby">{kwota(wynik.zaoszczedzoneOdsetki)}</strong>
          </div>

          <div className="wyniki-poboczne">
            {opcje.strategia === 'skrocenie_okresu' ? (
              <div>
                <small>Skracasz kredyt o:</small>
                <b className="plus">{wynik.zaoszczedzonyCzasTekst}</b>
                <span className="drobny-opis">Nowy czas spłaty: {sformatujCzas(wynik.nowyOkresMiesiecy)}</span>
              </div>
            ) : (
              <div>
                <small>Nowa niższa rata:</small>
                <b className="plus liczby">{kwota(wynik.nowaRata)}</b>
                <span className="drobny-opis">Poprzednia rata: {kwota(kredyt.rataMiesieczna)}. Liczone dla jednej nadpłaty teraz ({kwota(opcje.jednorazowo + opcje.miesiecznie)}), okres bez zmian ({sformatujCzas(wynik.nowyOkresMiesiecy)}).</span>
              </div>
            )}
          </div>
        </div>
      </section>

        {/* 3. Kamienie milowe i trofea (Gra o Kredyt) */}
        <KamienieMiloweKredytu kredyt={kredyt} opcje={opcje} />
      </div>
    </div>
  );
}
