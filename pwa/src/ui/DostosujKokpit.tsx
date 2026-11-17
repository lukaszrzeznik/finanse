import { useState } from 'react';
import { czyRodzajKafelka } from '../lib/kafelki/czyRodzajKafelka.ts';
import { DEFINICJE_KAFELKOW } from '../lib/kafelki/stale.ts';
import type { KonfiguracjaKokpitu, RodzajWlasnegoKafelka, WlasnyKafelek } from '../lib/kafelki/typy.ts';

type Props = {
  konfiguracja: KonfiguracjaKokpitu;
  zapisz: (nowa: KonfiguracjaKokpitu) => void;
  zamknij: () => void;
};

export function DostosujKokpit({ konfiguracja, zapisz, zamknij }: Props) {
  const [kolejnosc, setKolejnosc] = useState<string[]>(konfiguracja.kolejnosc);
  const [ukryte, setUkryte] = useState<string[]>(konfiguracja.ukryte);
  const [wlasne, setWlasne] = useState<WlasnyKafelek[]>(konfiguracja.wlasne);

  // Formularz nowego kafelka
  const [nowyTytul, setNowyTytul] = useState('');
  const [nowyRodzaj, setNowyRodzaj] = useState<RodzajWlasnegoKafelka>('cel');
  const [nowaAktualna, setNowaAktualna] = useState('');
  const [nowaDocelowa, setNowaDocelowa] = useState('');
  const [nowyTekst, setNowyTekst] = useState('');

  const pobierzNazwe = (id: string): string => {
    const def = DEFINICJE_KAFELKOW.find(([kId]) => kId === id);
    if (def) return def[1];
    const w = wlasne.find((k) => k.id === id);
    if (w) return `${w.tytul} (${w.rodzaj === 'cel' ? 'Cel' : w.rodzaj === 'aktywo' ? 'Aktywo' : 'Notatka'})`;
    return id;
  };

  const przelaczWidocznosc = (id: string, widoczny: boolean) => {
    const nowyUkryte = widoczny ? ukryte.filter((x) => x !== id) : [...ukryte, id];
    setUkryte(nowyUkryte);
  };

  const przesun = (indeks: number, kierunek: -1 | 1) => {
    const docelowy = indeks + kierunek;
    if (docelowy < 0 || docelowy >= kolejnosc.length) return;
    const nowa = [...kolejnosc];
    const tmp = nowa[indeks]!;
    nowa[indeks] = nowa[docelowy]!;
    nowa[docelowy] = tmp;
    setKolejnosc(nowa);
  };

  const dodajWlasny = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nowyTytul.trim()) return;

    const id = `wlasny-${Date.now()}`;
    const kafelek: WlasnyKafelek = {
      id,
      tytul: nowyTytul.trim(),
      rodzaj: nowyRodzaj,
      wartoscAktualna: Number.parseFloat(nowaAktualna.replace(',', '.')) || 0,
      wartoscDocelowa: Number.parseFloat(nowaDocelowa.replace(',', '.')) || undefined,
      tekst: nowyTekst.trim() || undefined,
    };

    const noweWlasne = [...wlasne, kafelek];
    const nowaKolejnosc = [id, ...kolejnosc];
    setWlasne(noweWlasne);
    setKolejnosc(nowaKolejnosc);

    setNowyTytul('');
    setNowaAktualna('');
    setNowaDocelowa('');
    setNowyTekst('');
  };

  const zatwierdz = () => {
    zapisz({ kolejnosc, ukryte, wlasne });
    zamknij();
  };

  return (
    <div className="dostosuj-kokpit">
      <p className="cichy">Układaj kafelki, decyduj co widzisz na ekranie głównym i dodawaj własne cele finansowe.</p>

      {/* Lista kafelków z sortowaniem i widocznością */}
      <h3 className="podtytul">Układ kafelków na pulpicie</h3>
      <ul className="sekcje-lista uklad-widzety">
        {kolejnosc.map((id, idx) => {
          const widoczny = !ukryte.includes(id);
          return (
            <li key={id} className="kafelek-zarzadzaj-wiersz">
              <label className="etykieta-przelacznika">
                <input
                  type="checkbox"
                  role="switch"
                  checked={widoczny}
                  onChange={(e) => przelaczWidocznosc(id, e.target.checked)}
                />
                <span className={widoczny ? '' : 'cichy'}>{pobierzNazwe(id)}</span>
              </label>

              <div className="strzalki">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => przesun(idx, -1)}
                  aria-label="W górę"
                >
                  ↑
                </button>
                <button
                  type="button"
                  disabled={idx === kolejnosc.length - 1}
                  onClick={() => przesun(idx, 1)}
                  aria-label="W dół"
                >
                  ↓
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      {/* Formularz dodawania własnego kafelka */}
      <details className="szczegoly-wpisu">
        <summary>+ Dodaj własny kafelek (Cel, Aktywo, Notatka)</summary>
        <form className="formularz" onSubmit={dodajWlasny}>
          <label className="pole-tekstowe">
            <span>Nazwa kafelka</span>
            <input
              type="text"
              placeholder="np. Poduszka 100k, Portfel IKE, Nowe auto"
              value={nowyTytul}
              onChange={(e) => setNowyTytul(e.target.value)}
              required
            />
          </label>

          <label className="pole-tekstowe">
            <span>Rodzaj kafelka</span>
            <select
              value={nowyRodzaj}
              onChange={(e) => { if (czyRodzajKafelka(e.target.value)) setNowyRodzaj(e.target.value); }}
            >
              <option value="cel">Cel / Skarbonka (z paskiem postępu)</option>
              <option value="aktywo">Własne Aktywo / Inwestycja</option>
              <option value="notatka">Notatka / Przypomnienie</option>
            </select>
          </label>

          {nowyRodzaj !== 'notatka' && (
            <label className="pole-tekstowe">
              <span>Wartość obecna (PLN)</span>
              <input
                type="number"
                placeholder="0"
                value={nowaAktualna}
                onChange={(e) => setNowaAktualna(e.target.value)}
              />
            </label>
          )}

          {nowyRodzaj === 'cel' && (
            <label className="pole-tekstowe">
              <span>Wartość docelowa (PLN)</span>
              <input
                type="number"
                placeholder="np. 50000"
                value={nowaDocelowa}
                onChange={(e) => setNowaDocelowa(e.target.value)}
              />
            </label>
          )}

          {nowyRodzaj === 'notatka' && (
            <label className="pole-tekstowe">
              <span>Treść notatki</span>
              <textarea
                placeholder="Twoje zasady lub cele na ten miesiąc..."
                value={nowyTekst}
                onChange={(e) => setNowyTekst(e.target.value)}
                rows={2}
              />
            </label>
          )}

          <button type="submit" className="link">+ Dodaj ten kafelek</button>
        </form>
      </details>

      <button type="button" className="niebezpieczny pewny" onClick={zatwierdz}>
        Zapisz i zastosuj układ
      </button>
    </div>
  );
}
