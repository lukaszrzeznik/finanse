import { useZgraj } from '../hooks/useZgraj.ts';
import type { WynikZgrania } from '../lib/dane/typy.ts';

type Props = { zgraj: () => Promise<WynikZgrania>; odswiez: () => void };

/** Mały przycisk w nagłówku: ręcznie zgrywa świeże dane z banku (poza harmonogramem). */
export function PrzyciskZgraj({ zgraj, odswiez }: Props) {
  const { stan, uruchom } = useZgraj(zgraj, odswiez);
  return (
    <span className="zgraj">
      <button type="button" className="przycisk-zgraj" disabled={stan.trwa} aria-busy={stan.trwa} title="Pobierz teraz świeże dane z banku" onClick={() => void uruchom()}>{stan.trwa ? 'Zgrywam…' : 'Zgraj'}</button>
      <span className={stan.blad ? 'zgraj-komunikat blad' : 'zgraj-komunikat'} role="status">{stan.komunikat}</span>
    </span>
  );
}
