// Ekran ustawień (szuflada): wygląd, układ ekranu głównego i parametry analizy. Zmiany działają od razu i są zapamiętywane.
import { UstawieniaInteligencji } from './UstawieniaInteligencji.tsx';
import { useUstawienia } from '../hooks/useUstawienia.ts';
import { GESTOSCI, HORYZONTY, MAX_MNOZNIK } from '../lib/ustawienia/stale.ts';
import { PrzelacznikiSekcji } from './PrzelacznikiSekcji.tsx';
import { Segmenty } from './Segmenty.tsx';
import { Suwak } from './Suwak.tsx';
import { WyborAkcentu } from './WyborAkcentu.tsx';

type Props = { edytujKategorie: () => void; dostosujKokpit: () => void; presetKokpitu: (p: 'minimalny' | 'pelny') => void };

export function Ustawienia({ edytujKategorie, dostosujKokpit, presetKokpitu }: Props) {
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
      <p className="cichy">Zacznij od minimum (konta, płatności, ostatnie operacje) albo pokaż wszystko, a potem dostosuj kafelki.</p>
      <div className="style-motywu">
        <button type="button" onClick={() => presetKokpitu('minimalny')}>Minimalny</button>
        <button type="button" onClick={() => presetKokpitu('pelny')}>Pełny</button>
      </div>
      <button type="button" className="glowny" onClick={dostosujKokpit}>Dostosuj kafelki</button>
      <h3 className="podtytul">Gotówka</h3>
      <ul className="sekcje-lista"><li><label><span>Ręczne wpisy gotówkowe</span><input type="checkbox" role="switch" checked={u.gotowka} onChange={(e) => zmien({ gotowka: e.target.checked })} /></label></li></ul>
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
