import { nazwaKafelka } from '../lib/kafelki/nazwaKafelka.ts';
import { kwota } from '../lib/format/kwota.ts';
import type { WynikNaDzis } from '../lib/naDzis/typy.ts';
import { Liczba } from './Liczba.tsx';

type Props = { wynik: WynikNaDzis; celOszczedzania: number; otworzUstawienia: () => void };

const OPISY = {
  ok: 'W normie',
  ciasno: 'Ciasno',
  przekroczone: 'Ponad budżet',
  zamkniety: 'Miesiąc zamknięty',
} as const;

/** Jedno pytanie na wejściu: ile mogę dziś wydać. Dotknięcie otwiera ustawienie celu oszczędzania. */
export function KafelekNaDzis({ wynik, celOszczedzania, otworzUstawienia }: Props) {
  const zamkniety = wynik.status === 'zamkniety';
  const podpis = zamkniety
    ? 'Bilans miesiąca'
    : wynik.status === 'przekroczone'
      ? 'Budżet miesiąca jest już przekroczony'
      : `Zostało na dziś · limit ${kwota(wynik.naDzien)}`;
  const wartosc = zamkniety ? wynik.bilans : wynik.status === 'przekroczone' ? wynik.pozostalo : wynik.zostaloDzis;
  return (
    <button type="button" className={`kafelek-kokpitu kafelek-na-dzis status-${wynik.status}`} onClick={otworzUstawienia} aria-label="Na dziś: zmień cel oszczędzania">
      <div className="kafelek-naglowek">
        <span className="etykieta-kicker">{nazwaKafelka('na_dzis')}</span>
        <span className={`odznaka-drobna status-${wynik.status}`}>{OPISY[wynik.status]}</span>
      </div>
      <h3 className="kafelek-wartosc liczby"><Liczba wartosc={wartosc} /></h3>
      <p className="cichy">{podpis}</p>
      {!zamkniety && (
        <dl className="na-dzis-metryki">
          <div><dt>Wydano</dt><dd className="liczby">{kwota(wynik.wydano)}</dd></div>
          <div><dt>Stałe przed Tobą</dt><dd className="liczby">{kwota(wynik.stalePozostale)}</dd></div>
          <div><dt>Do końca · {wynik.dni} dni</dt><dd className="liczby">{kwota(Math.max(0, wynik.pozostalo))}</dd></div>
        </dl>
      )}
      {!zamkniety && <p className="cichy drobny">Odkładasz {Math.round(celOszczedzania * 100)}% przychodu ({kwota(wynik.oszczednosci)}) · dotknij, aby zmienić</p>}
    </button>
  );
}
