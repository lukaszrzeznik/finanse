// Centrum sterowania (szuflada): wygląd, ekran główny, pieniądze, kategorie, AI. Wszystko zapisuje się w jednym miejscu (ustawienia). Zmiany działają od razu i są zapamiętywane.
import { UstawieniaInteligencji } from './UstawieniaInteligencji.tsx';
import { useUstawienia } from '../hooks/useUstawienia.ts';
import { MAX_PROG_ROZJAZDU } from '../lib/okres/stale.ts';
import { MAX_CEL_OSZCZEDZANIA } from '../lib/naDzis/stale.ts';
import { GESTOSCI, HORYZONTY, MAX_MNOZNIK, STYLE_MOTYWU } from '../lib/ustawienia/stale.ts';
import { Segmenty } from './Segmenty.tsx';
import { Suwak } from './Suwak.tsx';
import { WyborAkcentu } from './WyborAkcentu.tsx';

type Props = { edytujKategorie: () => void; dostosujKokpit: () => void; presetKokpitu: (p: 'minimalny' | 'pelny') => void; otworzKredyt: () => void };

export function Ustawienia({ edytujKategorie, dostosujKokpit, presetKokpitu, otworzKredyt }: Props) {
  const { ustawienia: u, zmien, resetuj, synchronizacja } = useUstawienia();
  return (
    <div className="formularz ustawienia">
      <h2>Ustawienia</h2>
      <p className="cichy">{synchronizacja}</p>
      <section className="ustawienia-sekcja" aria-label="Wygląd">
        <h3 className="podtytul">Wygląd</h3>
        <Segmenty etykieta="Motyw" opcje={[["systemowy", "System"], ["jasny", "Jasny"], ["ciemny", "Ciemny"]]} wartosc={u.motyw} zmien={(motyw) => zmien({ motyw })} />
        <p className="cichy">Styl jednym dotknięciem</p>
        <div className="style-motywu">
          {STYLE_MOTYWU.map(([nazwa, styl]) => <button key={nazwa} type="button" onClick={() => zmien(styl)}>{nazwa}</button>)}
        </div>
        <WyborAkcentu akcent={u.akcent} zmien={(akcent) => zmien({ akcent })} />
        <Suwak etykieta="Poświata tła" wartosc={u.aura} max={MAX_MNOZNIK} zmien={(aura) => zmien({ aura })} />
        <Suwak etykieta="Szkło" wartosc={u.szklo} max={MAX_MNOZNIK} zmien={(szklo) => zmien({ szklo })} />
        <Segmenty etykieta="Gęstość" opcje={GESTOSCI} wartosc={u.gestosc} zmien={(gestosc) => zmien({ gestosc })} />
      </section>
      <section className="ustawienia-sekcja" aria-label="Ekran główny">
        <h3 className="podtytul">Ekran główny</h3>
        <p className="cichy">Zacznij od minimum (konta, płatności, ostatnie operacje) albo pokaż wszystko, a potem dostosuj kafelki.</p>
        <div className="style-motywu">
          <button type="button" onClick={() => presetKokpitu('minimalny')}>Minimalny</button>
          <button type="button" onClick={() => presetKokpitu('pelny')}>Pełny</button>
        </div>
        <button type="button" className="glowny" onClick={dostosujKokpit}>Dostosuj kafelki</button>
      </section>
      <section className="ustawienia-sekcja" aria-label="Pieniądze">
        <h3 className="podtytul">Pieniądze</h3>
        <Suwak etykieta="Cel oszczędzania (część przychodu)" wartosc={u.celOszczedzania} max={MAX_CEL_OSZCZEDZANIA} zmien={(celOszczedzania) => zmien({ celOszczedzania })} />
        <Suwak etykieta="Cel retencji kapitału" wartosc={u.celRetencji} max={1} zmien={(celRetencji) => zmien({ celRetencji })} />
        <Suwak etykieta="Próg rozjazdu w analizie" wartosc={u.progRozjazdu} max={MAX_PROG_ROZJAZDU} zmien={(progRozjazdu) => zmien({ progRozjazdu })} />
        <button type="button" className="glowny" onClick={otworzKredyt}>Kredyt i nieruchomość</button>
      </section>
      <section className="ustawienia-sekcja" aria-label="Gotówka">
        <h3 className="podtytul">Gotówka</h3>
        <ul className="sekcje-lista"><li><label><span>Ręczne wpisy gotówkowe</span><input type="checkbox" role="switch" checked={u.gotowka} onChange={(e) => zmien({ gotowka: e.target.checked })} /></label></li></ul>
      </section>
      <section className="ustawienia-sekcja" aria-label="Kategorie">
        <h3 className="podtytul">Kategorie</h3>
        <button type="button" className="glowny" onClick={edytujKategorie}>Edytuj kategorie ({u.kategorie.length})</button>
      </section>
      <section className="ustawienia-sekcja" aria-label="Inteligencja">
        <UstawieniaInteligencji/>
      </section>
      <section className="ustawienia-sekcja" aria-label="Nadchodzące płatności: ile dni do przodu">
        <h3 className="podtytul">Nadchodzące płatności: ile dni do przodu</h3>
        <Segmenty etykieta="Horyzont" opcje={HORYZONTY.map((h): [string, string] => [String(h), `${h} dni`])} wartosc={String(u.horyzontNadchodzacych)} zmien={(h) => zmien({ horyzontNadchodzacych: Number(h) })} />
      </section>
      <button type="button" className="niebezpieczny" onClick={resetuj}>Przywróć domyślne</button>
    </div>
  );
}
