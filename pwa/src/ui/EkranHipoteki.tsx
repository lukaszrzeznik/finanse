import type { ParametryKredytu } from '../lib/kredyt/typy.ts';
import { KredytWidok } from './KredytWidok.tsx';

type Props = { kredyt: ParametryKredytu; wroc: () => void; edytuj: () => void };

/** Pełne wyliczenia hipoteki jako podwidok Planu, z powrotem do Planu. */
export function EkranHipoteki({ kredyt, wroc, edytuj }: Props) {
  return (
    <div className="ekran-hipoteki">
      <button type="button" className="link wroc-do-planu" onClick={wroc}>‹ Plan</button>
      <KredytWidok kredyt={kredyt} otworzEdycje={edytuj} />
    </div>
  );
}
