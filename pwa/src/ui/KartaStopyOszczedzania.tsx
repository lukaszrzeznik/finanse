import { motion } from 'motion/react';
import { stopaOszczedzania } from '../lib/analiza/stopaOszczedzania.ts';
import type { Konto, Transakcja } from '../lib/dane/typy.ts';
import { sumyMiesiaca } from '../lib/analiza/sumyMiesiaca.ts';
import { aktualnyMiesiac } from '../lib/miesiac/aktualnyMiesiac.ts';
import { useMemo } from 'react';
import { useUstawienia } from '../hooks/useUstawienia.ts';

type Props = { transakcje: Transakcja[]; konta: Konto[]; miesiac: string };

/** Stopa oszczędzania miesiąca: ile z każdego 1 000 zł wpływów zostaje po wydatkach, na tle celu z ustawień. Te same sumy co w Analizie. */
export function KartaStopyOszczedzania({ transakcje, konta, miesiac }: Props) {
  const { ustawienia } = useUstawienia();
  const sumy = useMemo(() => sumyMiesiaca(transakcje, konta, miesiac), [transakcje, konta, miesiac]);
  const stopa = stopaOszczedzania(sumy.wplywy, sumy.bilans);
  const cel = Math.round(ustawienia.celOszczedzania * 100);
  const zaokraglona = stopa === null ? null : Math.round(stopa);
  const naTysiac = zaokraglona === null ? null : Math.abs(zaokraglona * 10);
  const wypelnienie = zaokraglona === null ? 0 : Math.max(0, Math.min(100, zaokraglona));
  const trwa = miesiac === aktualnyMiesiac();
  const osiagnieto = zaokraglona !== null && zaokraglona >= cel;
  return (
    <section className="karta-modul stopa-karta" aria-label="Stopa oszczędzania">
      <span className="etykieta-kicker">Stopa oszczędzania</span>
      {zaokraglona === null ? (
        <>
          <h2 className="stopa-liczba cichy liczby">—</h2>
          <p className="cichy">Brak wpływów w tym miesiącu, więc stopy nie da się policzyć.</p>
        </>
      ) : (
        <>
          <h2 className={`stopa-liczba liczby ${zaokraglona >= 0 ? 'plus' : 'minus'}`}>{zaokraglona}%</h2>
          <p className="cichy">
            {zaokraglona >= 0
              ? <>Z każdego 1 000 zł wpływów zostaje Ci <b>{naTysiac}&nbsp;zł</b></>
              : <>Wydajesz więcej, niż wpływa: na każde 1 000 zł wpływów brakuje <b>{naTysiac}&nbsp;zł</b></>}
          </p>
        </>
      )}
      <div className="stopa-pasek-kontener">
        <div className="pasek-postepu stopa-postep" role="img" aria-label={`Stopa oszczędzania ${zaokraglona === null ? 'bez danych' : `${zaokraglona}%`}, cel ${cel}%`}>
          <motion.div className="pasek-wypelnienie stopa-wypelnienie" style={{ width: `${wypelnienie}%` }} layout />
        </div>
        <div className="stopa-prog">
          <span>Twój cel: <b>min. {cel}%</b></span>
          <span className={osiagnieto ? 'plus' : 'cichy'}>
            {zaokraglona === null ? '' : osiagnieto ? 'Cel osiągnięty' : `Do celu brakuje ${cel - zaokraglona} pkt proc.`}
          </span>
        </div>
      </div>
      {trwa && zaokraglona !== null && <p className="cichy drobny">Miesiąc trwa: wynik jeszcze się zmieni.</p>}
    </section>
  );
}
