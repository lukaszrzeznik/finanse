import { Ikona } from './Ikona.tsx';

export type Zakladka = 'kokpit' | 'kredyt' | 'alokacja';

type Props = {
  aktualna: Zakladka;
  zmien: (z: Zakladka) => void;
};

export function NawigacjaZakladek({ aktualna, zmien }: Props) {
  return (
    <nav className="nawigacja-zakladek" aria-label="Główne widoki aplikacji">
      <button
        type="button"
        className={`zakladka-przycisk ${aktualna === 'kokpit' ? 'aktywna' : ''}`}
        onClick={() => zmien('kokpit')}
      >
        <Ikona nazwa="kokpit" />
        <span>Kokpit</span>
      </button>

      <button
        type="button"
        className={`zakladka-przycisk ${aktualna === 'kredyt' ? 'aktywna' : ''}`}
        onClick={() => zmien('kredyt')}
      >
        <Ikona nazwa="dom" />
        <span>Kredyt</span>
      </button>

      <button
        type="button"
        className={`zakladka-przycisk ${aktualna === 'alokacja' ? 'aktywna' : ''}`}
        onClick={() => zmien('alokacja')}
      >
        <Ikona nazwa="wykres" />
        <span>Alokacja</span>
      </button>
    </nav>
  );
}
