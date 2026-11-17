import { motion } from 'motion/react';
import type { Konto } from '../lib/dane/typy.ts';
import { kwota } from '../lib/format/kwota.ts';
import { PRESS, SKALA_PRESS } from '../lib/ruch/ustawienia.ts';

type Props = { konta: Konto[]; wybrane: string | null; wybierz: (uid: string | null) => void };

export function Konta({ konta, wybrane, wybierz }: Props) {
  return (
    <div className="konta" role="group" aria-label="Konta">
      {konta.map((k) => {
        const aktywne = k.uid === wybrane;
        return (
          <motion.button key={k.uid} type="button" aria-pressed={aktywne} className={aktywne ? 'konto aktywne' : 'konto'}
            whileTap={{ scale: SKALA_PRESS }} transition={PRESS} onClick={() => wybierz(aktywne ? null : k.uid)}>
            <span className="konto-nazwa">{k.nazwa}{k.ibanKoniec ? ` · ${k.ibanKoniec}` : ''}</span>
            <strong className="liczby">{kwota(k.saldo,k.waluta)}</strong>
          </motion.button>
        );
      })}
    </div>
  );
}
