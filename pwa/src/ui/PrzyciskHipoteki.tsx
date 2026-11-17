import { kwota } from '../lib/format/kwota.ts';
import { sformatujCzas } from '../lib/format/sformatujCzas.ts';
import { czyPustyKredyt } from '../lib/kredyt/czyPustyKredyt.ts';
import type { ParametryKredytu } from '../lib/kredyt/typy.ts';

type Props = { kredyt: ParametryKredytu; otworz: () => void };

/** Mały przycisk w Planie: krótkie podsumowanie hipoteki i przejście do pełnych wyliczeń (nadpłaty, LTV, kamienie milowe). */
export function PrzyciskHipoteki({ kredyt, otworz }: Props) {
  const pusty = czyPustyKredyt(kredyt);
  return (
    <button type="button" className="przycisk-hipoteki" onClick={otworz} aria-label="Hipoteka: otwórz wyliczenia">
      <span className="przycisk-hipoteki-opis">
        <b>Hipoteka</b>
        <small className="cichy">
          {pusty ? 'Nie dodano kredytu' : `${kwota(kredyt.pozostalyKapital)} · rata ${kwota(kredyt.rataMiesieczna)} · ${sformatujCzas(kredyt.pozostaloMiesiecy)}`}
        </small>
      </span>
      <span className="przycisk-hipoteki-akcja" aria-hidden="true">{pusty ? 'Dodaj' : 'Wyliczenia'} ›</span>
    </button>
  );
}
