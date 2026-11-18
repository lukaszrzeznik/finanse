import type { DefinicjaKategorii, Rozstrzygniecia } from '../lib/kategorie/typy.ts';
import { WierszSprzedawcy } from './WierszSprzedawcy.tsx';

type Props = {
  rozstrzygniecia: Rozstrzygniecia;
  kategorie: DefinicjaKategorii[];
  wybierz: (klucz: string, kategoria: string) => void;
  /** Zapisuje kilka decyzji naraz jedną zmianą ustawień. */
  wybierzWiele: (pary: { klucz: string; kategoria: string }[]) => void;
  edytujKategorie: () => void;
};

/** Zakładka Kategorie: aplikacja uczy się wyłącznie z Twoich decyzji; tu rozstrzygasz sprzedawców, których nie rozpoznaje, i poprawiasz to, co ustaliła sama. */
export function EkranKategorii({ rozstrzygniecia, kategorie, wybierz, wybierzWiele, edytujKategorie }: Props) {
  const { nieznane, auto } = rozstrzygniecia;
  const podpowiedzi = nieznane.flatMap((g) => (g.kategoria ? [{ klucz: g.klucz, kategoria: g.kategoria }] : []));
  return (
    <>
      <section className="panel" aria-label="Do rozstrzygnięcia">
        <h2>Do rozstrzygnięcia ({nieznane.length})</h2>
        <p className="cichy">Wybierz kategorię raz, a aplikacja zapamięta sprzedawcę, zastosuje to do wszystkich jego wydatków (także dawnych) i podpowie podobnych. „Inne” też jest decyzją: sprzedawca przestanie tu wracać.</p>
        {podpowiedzi.length > 0 && (
          <button type="button" className="glowny przyjmij-wszystkie" onClick={() => wybierzWiele(podpowiedzi)}>Przyjmij wszystkie podpowiedzi ({podpowiedzi.length})</button>
        )}
        {nieznane.length === 0 ? (
          <div className="pusty-stan"><b>Wszystko ma kategorię</b><small>Nowe, nieznane wydatki pojawią się tutaj po synchronizacji z bankiem.</small></div>
        ) : (
          <ul className="sekcje-lista">{nieznane.map((g) => <WierszSprzedawcy key={g.klucz} grupa={g} kategorie={kategorie} wybierz={wybierz} stan="nieznany" />)}</ul>
        )}
      </section>
      <section className="panel" aria-label="Nauczone automatycznie">
        <h2>Nauczone automatycznie ({auto.length})</h2>
        <p className="cichy">Te kategorie ustaliłem sam, bo nazwa pasuje do sprzedawców, których sam wcześniej rozstrzygnąłeś. Jeśli coś jest źle, zmień kategorię: Twoja decyzja ma pierwszeństwo.</p>
        {auto.length === 0 ? <p className="cichy">Na razie nic. Uczę się, gdy rozstrzygniesz kilku podobnych sprzedawców.</p> : (
          <ul className="sekcje-lista">{auto.map((g) => <WierszSprzedawcy key={g.klucz} grupa={g} kategorie={kategorie} wybierz={wybierz} stan="auto" />)}</ul>
        )}
      </section>
      <button type="button" className="link" onClick={edytujKategorie}>Edytuj kategorie i zapamiętane reguły</button>
    </>
  );
}
