import { AKCENTY, DOMYSLNY_AKCENT } from '../lib/ustawienia/stale.ts';

type Props = { akcent: string | null; zmien: (a: string | null) => void };

export function WyborAkcentu({ akcent, zmien }: Props) {
  return (
    <div className="akcenty" role="radiogroup" aria-label="Kolor akcentu">
      <button type="button" role="radio" aria-checked={akcent === null} className={akcent === null ? 'probka domyslny aktywny' : 'probka domyslny'} onClick={() => zmien(null)}>Auto</button>
      {AKCENTY.map((k) => (
        <button key={k} type="button" role="radio" aria-checked={akcent === k} aria-label={`Akcent ${k}`} className={akcent === k ? 'probka aktywny' : 'probka'} style={{ background: k }} onClick={() => zmien(k)} />
      ))}
      <input type="color" className="probka wlasny" value={akcent ?? DOMYSLNY_AKCENT} onChange={(e) => zmien(e.target.value)} aria-label="Własny kolor akcentu" />
    </div>
  );
}
