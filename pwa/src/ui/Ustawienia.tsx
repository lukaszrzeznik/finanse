// Ekran ustawień (szuflada): wygląd, układ ekranu głównego i parametry analizy. Zmiany działają od razu i są zapamiętywane.
import { useUstawienia } from '../hooks/useUstawienia.ts';
import { GESTOSCI, HORYZONTY, MAX_MNOZNIK } from '../lib/ustawienia/stale.ts';
import { PrzelacznikiSekcji } from './PrzelacznikiSekcji.tsx';
import { Segmenty } from './Segmenty.tsx';
import { Suwak } from './Suwak.tsx';
import { WyborAkcentu } from './WyborAkcentu.tsx';

type Props = { edytujKategorie: () => void };

export function Ustawienia({ edytujKategorie }: Props) {
  const { ustawienia: u, zmien, resetuj } = useUstawienia();
  return (
    <div className="formularz ustawienia">
      <h2>Ustawienia</h2>
      <h3 className="podtytul">Wygląd</h3>
      <WyborAkcentu akcent={u.akcent} zmien={(akcent) => zmien({ akcent })} />
      <Suwak etykieta="Poświata tła" wartosc={u.aura} max={MAX_MNOZNIK} zmien={(aura) => zmien({ aura })} />
      <Suwak etykieta="Szkło" wartosc={u.szklo} max={MAX_MNOZNIK} zmien={(szklo) => zmien({ szklo })} />
      <Segmenty etykieta="Gęstość" opcje={GESTOSCI} wartosc={u.gestosc} zmien={(gestosc) => zmien({ gestosc })} />
      <h3 className="podtytul">Ekran główny</h3>
      <PrzelacznikiSekcji sekcje={u.sekcje} zmien={(id, widoczna) => zmien({ sekcje: { ...u.sekcje, [id]: widoczna } })} />
      <h3 className="podtytul">Kategorie</h3>
      <button type="button" className="glowny" onClick={edytujKategorie}>Edytuj kategorie ({u.kategorie.length})</button>
      <h3 className="podtytul">Nadchodzące płatności: ile dni do przodu</h3>
      <Segmenty etykieta="Horyzont" opcje={HORYZONTY.map((h): [string, string] => [String(h), `${h} dni`])} wartosc={String(u.horyzontNadchodzacych)} zmien={(h) => zmien({ horyzontNadchodzacych: Number(h) })} />
      <button type="button" className="niebezpieczny" onClick={resetuj}>Przywróć domyślne</button>
    </div>
  );
}
