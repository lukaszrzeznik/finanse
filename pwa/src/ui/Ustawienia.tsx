// Ekran ustawień (szuflada): wygląd, układ ekranu głównego i parametry analizy. Zmiany działają od razu i są zapamiętywane.
import { UstawieniaUkladu } from './UstawieniaUkladu.tsx';
import { UstawieniaInteligencji } from './UstawieniaInteligencji.tsx';
import { useUstawienia } from '../hooks/useUstawienia.ts';
import { GESTOSCI, HORYZONTY, MAX_MNOZNIK } from '../lib/ustawienia/stale.ts';
import { PrzelacznikiSekcji } from './PrzelacznikiSekcji.tsx';
import { Segmenty } from './Segmenty.tsx';
import { Suwak } from './Suwak.tsx';
import { WyborAkcentu } from './WyborAkcentu.tsx';

type Props = { edytujKategorie: () => void };

export function Ustawienia({ edytujKategorie }: Props) {
  const { ustawienia: u, zmien, resetuj, synchronizacja } = useUstawienia();
  return (
    <div className="formularz ustawienia">
      <h2>Ustawienia</h2>
      <p className="cichy">{synchronizacja}</p>
      <h3 className="podtytul">Wygląd</h3>
      <Segmenty etykieta="Motyw" opcje={[["systemowy", "System"], ["jasny", "Jasny"], ["ciemny", "Ciemny"]]} wartosc={u.motyw} zmien={(motyw) => zmien({ motyw })} />
      <p className="cichy">Styl jednym dotknięciem</p>
      <div className="style-motywu">
        <button type="button" onClick={()=>zmien({akcent:null,aura:1,szklo:1})}>Liquid Glass</button>
        <button type="button" onClick={()=>zmien({akcent:'#7DD3FC',aura:0.45,szklo:0.8})}>Ocean</button>
        <button type="button" onClick={()=>zmien({akcent:'#C4B5FD',aura:0.7,szklo:1.2})}>Lawenda</button>
        <button type="button" onClick={()=>zmien({akcent:null,aura:0,szklo:0})}>Minimal</button>
      </div>
      <WyborAkcentu akcent={u.akcent} zmien={(akcent) => zmien({ akcent })} />
      <Suwak etykieta="Poświata tła" wartosc={u.aura} max={MAX_MNOZNIK} zmien={(aura) => zmien({ aura })} />
      <Suwak etykieta="Szkło" wartosc={u.szklo} max={MAX_MNOZNIK} zmien={(szklo) => zmien({ szklo })} />
      <Segmenty etykieta="Gęstość" opcje={GESTOSCI} wartosc={u.gestosc} zmien={(gestosc) => zmien({ gestosc })} />
      <h3 className="podtytul">Ekran główny</h3>
      <UstawieniaUkladu/>
      <details className="szczegoly-wpisu"><summary>Skróty wewnątrz widżetów</summary><PrzelacznikiSekcji sekcje={u.sekcje} zmien={(id, widoczna) => zmien({ sekcje: { ...u.sekcje, [id]: widoczna } })}/></details>
      <h3 className="podtytul">Kategorie</h3>
      <button type="button" className="glowny" onClick={edytujKategorie}>Edytuj kategorie ({u.kategorie.length})</button>
      <UstawieniaInteligencji/>
      <h3 className="podtytul">Nadchodzące płatności: ile dni do przodu</h3>
      <Segmenty etykieta="Horyzont" opcje={HORYZONTY.map((h): [string, string] => [String(h), `${h} dni`])} wartosc={String(u.horyzontNadchodzacych)} zmien={(h) => zmien({ horyzontNadchodzacych: Number(h) })} />
      <button type="button" className="niebezpieczny" onClick={resetuj}>Przywróć domyślne</button>
    </div>
  );
}
