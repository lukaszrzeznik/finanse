import { SEKCJE } from '../lib/ustawienia/stale.ts';
import type { IdSekcji, Ustawienia } from '../lib/ustawienia/typy.ts';

type Props = { sekcje: Ustawienia['sekcje']; zmien: (id: IdSekcji, widoczna: boolean) => void };

export function PrzelacznikiSekcji({ sekcje, zmien }: Props) {
  return (
    <ul className="sekcje-lista">
      {SEKCJE.map(([id, nazwa]) => (
        <li key={id}>
          <label><span>{nazwa}</span><input type="checkbox" role="switch" checked={sekcje[id]} onChange={(e) => zmien(id, e.target.checked)} /></label>
        </li>
      ))}
    </ul>
  );
}
