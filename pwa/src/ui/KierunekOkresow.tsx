import type { Komunikat, PunktSerii } from '../lib/okres/typy.ts';
import { WykresOkresow } from './WykresOkresow.tsx';

/** Kierunek: wykres kilku ostatnich okresów i jedno zdanie werdyktu (rośnie, spada, bez trendu). */
export function KierunekOkresow({ seria, kierunek }: { seria: PunktSerii[]; kierunek: Komunikat }) {
  return (
    <section className="panel kierunek-okresow" aria-label="Kierunek">
      <h2>Kierunek</h2>
      <p className={`werdykt ${kierunek.ton}`} role="status">{kierunek.tekst}</p>
      <WykresOkresow seria={seria} />
    </section>
  );
}
