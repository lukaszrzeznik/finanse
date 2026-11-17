import { useState } from 'react';
import { nazwaKafelka } from '../lib/kafelki/nazwaKafelka.ts';
import { DEFINICJE_KAFELKOW } from '../lib/kafelki/stale.ts';
import type { IdKafelkaSystemowego, KonfiguracjaKokpitu, WlasnyKafelek } from '../lib/kafelki/typy.ts';
import { FormularzWlasnegoKafelka } from './FormularzWlasnegoKafelka.tsx';

type Props = {
  konfiguracja: KonfiguracjaKokpitu;
  zapisz: (nowa: KonfiguracjaKokpitu) => void;
  zamknij: () => void;
};

const RODZAJE_OPISY = { cel: 'Cel', aktywo: 'Aktywo', notatka: 'Notatka' } as const;
const czySystemowy = (id: string): id is IdKafelkaSystemowego => DEFINICJE_KAFELKOW.some(([k]) => k === id);

/** Lista wszystkich kafelków (także ukrytych): kolejność, widoczność i własne kafelki. Zapisuje całość naraz. */
export function DostosujKokpit({ konfiguracja, zapisz, zamknij }: Props) {
  const [kolejnosc, setKolejnosc] = useState<string[]>(konfiguracja.kolejnosc);
  const [ukryte, setUkryte] = useState<string[]>(konfiguracja.ukryte);
  const [wlasne, setWlasne] = useState<WlasnyKafelek[]>(konfiguracja.wlasne);

  const nazwa = (id: string): string => {
    if (czySystemowy(id)) return nazwaKafelka(id);
    const w = wlasne.find((k) => k.id === id);
    return w ? `${w.tytul} (${RODZAJE_OPISY[w.rodzaj]})` : id;
  };

  const przesun = (indeks: number, kierunek: -1 | 1) => {
    const a = kolejnosc[indeks];
    const b = kolejnosc[indeks + kierunek];
    if (a === undefined || b === undefined) return;
    const nowa = [...kolejnosc];
    nowa[indeks] = b;
    nowa[indeks + kierunek] = a;
    setKolejnosc(nowa);
  };

  const dodajWlasny = (kafelek: WlasnyKafelek) => {
    setWlasne([...wlasne, kafelek]);
    setKolejnosc([kafelek.id, ...kolejnosc]);
  };

  return (
    <div className="dostosuj-kokpit">
      <p className="cichy">Układaj kafelki, decyduj co widzisz na ekranie głównym i dodawaj własne cele finansowe.</p>
      <h3 className="podtytul">Układ kafelków na pulpicie</h3>
      <ul className="sekcje-lista uklad-widzety">
        {kolejnosc.map((id, idx) => {
          const widoczny = !ukryte.includes(id);
          return (
            <li key={id} className="kafelek-zarzadzaj-wiersz">
              <label className="etykieta-przelacznika">
                <input type="checkbox" role="switch" checked={widoczny} onChange={(e) => setUkryte(e.target.checked ? ukryte.filter((x) => x !== id) : [...ukryte, id])} />
                <span className={widoczny ? '' : 'cichy'}>{nazwa(id)}</span>
              </label>
              <div className="strzalki">
                <button type="button" disabled={idx === 0} onClick={() => przesun(idx, -1)} aria-label="W górę">↑</button>
                <button type="button" disabled={idx === kolejnosc.length - 1} onClick={() => przesun(idx, 1)} aria-label="W dół">↓</button>
              </div>
            </li>
          );
        })}
      </ul>
      <FormularzWlasnegoKafelka dodaj={dodajWlasny} />
      <button type="button" className="niebezpieczny pewny" onClick={() => { zapisz({ kolejnosc, ukryte, wlasne }); zamknij(); }}>
        Zapisz i zastosuj układ
      </button>
    </div>
  );
}
