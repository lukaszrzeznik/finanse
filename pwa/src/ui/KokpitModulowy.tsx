import type { Cykliczna } from '../lib/analiza/typy.ts';
import type { PodsumowanieAlokacji } from '../lib/alokacja/typy.ts';
import type { Konto, Transakcja } from '../lib/dane/typy.ts';
import type { KonfiguracjaKokpitu } from '../lib/kafelki/typy.ts';
import type { ParametryKredytu } from '../lib/kredyt/typy.ts';
import type { PodsumowanieNetWorth } from '../lib/majatek/obliczNetWorth.ts';
import { KafelekKredyt } from './KafelekKredyt.tsx';
import { KafelekMajatek } from './KafelekMajatek.tsx';
import { KafelekNadwyzka } from './KafelekNadwyzka.tsx';
import { KafelekRetencja } from './KafelekRetencja.tsx';
import { KafelekWlasny } from './KafelekWlasny.tsx';
import { KartaRunway } from './KartaRunway.tsx';
import { KartaPodatkiB2B } from './KartaPodatkiB2B.tsx';
import { FreedomMultiplier } from './FreedomMultiplier.tsx';
import type { ProfilB2B, WynikPodatkowB2B, WynikRunway } from '../lib/executive/typy.ts';
import { Konta } from './Konta.tsx';
import { Lista } from './Lista.tsx';
import { Nadchodzace } from './Nadchodzace.tsx';

type Props = {
  konfiguracja: KonfiguracjaKokpitu;
  otworzDostosuj: () => void;
  otworzRytual?: () => void;
  usunWlasny: (id: string) => void;
  netWorth: PodsumowanieNetWorth;
  kredyt: ParametryKredytu;
  alokacja: PodsumowanieAlokacji;
  runway: WynikRunway;
  podatkiB2B: WynikPodatkowB2B;
  profilB2B: ProfilB2B;
  zmienProfilB2B: (p: ProfilB2B) => void;
  konta: Konto[];
  wybraneKonto: string | null;
  wybierzKonto: (uid: string | null) => void;
  wkrotce: Cykliczna[];
  ostatnie: Transakcja[];
  otworzTransakcje: (t: Transakcja) => void;
  przejdzDoTransakcji: () => void;
  przejdzDoPlanu: () => void;
};

export function KokpitModulowy({
  konfiguracja,
  otworzDostosuj,
  otworzRytual,
  usunWlasny,
  netWorth,
  kredyt,
  alokacja,
  runway,
  podatkiB2B,
  profilB2B,
  zmienProfilB2B,
  konta,
  wybraneKonto,
  wybierzKonto,
  wkrotce,
  ostatnie,
  otworzTransakcje,
  przejdzDoTransakcji,
  przejdzDoPlanu,
}: Props) {
  const { kolejnosc, ukryte, wlasne } = konfiguracja;
  const widoczne = kolejnosc.filter((id) => !ukryte.includes(id));

  return (
    <div className="kokpit-modulowy">
      <div className="kokpit-pasek-akcji">
        <span className="cichy">Twój Spersonalizowany Pulpit</span>
        <div className="kokpit-akcje-prawa">
          {otworzRytual && (
            <button type="button" className="link akcent drobny" onClick={otworzRytual}>
              ⚡ Rytuał Wypłaty
            </button>
          )}
          <button type="button" className="link drobny" onClick={otworzDostosuj}>
            ⚙️ Dostosuj kafelki
          </button>
        </div>
      </div>

      <div className="kokpit-siatka">
        {widoczne.map((id) => {
          if (id === 'majatek') {
            return <KafelekMajatek key={id} netWorth={netWorth} przejdzDoPlanu={przejdzDoPlanu} />;
          }

          if (id === 'runway') {
            return <KartaRunway key={id} runway={runway} otworzRytual={otworzRytual} />;
          }

          if (id === 'kredyt') {
            return <KafelekKredyt key={id} kredyt={kredyt} przejdzDoPlanu={przejdzDoPlanu} />;
          }

          if (id === 'podatki') {
            return (
              <KartaPodatkiB2B
                key={id}
                wynik={podatkiB2B}
                profil={profilB2B}
                zmienProfil={zmienProfilB2B}
              />
            );
          }

          if (id === 'czas_wolnosc') {
            return (
              <FreedomMultiplier
                key={id}
                rataKredytu={kredyt.rataMiesieczna}
                kosztyBazy={alokacja.staleKwota}
                dniowkaPoczatkowa={profilB2B.stawkaDniowka}
              />
            );
          }

          if (id === 'nadwyzka') {
            return (
              <KafelekNadwyzka
                key={id}
                wolnaNadwyzka={alokacja.wolnaNadwyzka}
                wplywy={alokacja.wplywy}
                wydatki={alokacja.wydatkiCalkowite}
              />
            );
          }

          if (id === 'retencja') {
            return <KafelekRetencja key={id} retencjaProcent={alokacja.retencjaProcent} />;
          }

          if (id === 'rachunki') {
            return (
              <div key={id} className="kafelek-kokpitu kafelek-rachunki">
                <span className="etykieta-kicker">Rachunki i Płynność</span>
                <Konta konta={konta} wybrane={wybraneKonto} wybierz={wybierzKonto} />
              </div>
            );
          }

          if (id === 'platnosci') {
            return (
              <div key={id} className="kafelek-kokpitu kafelek-platnosci">
                <span className="etykieta-kicker">Nadchodzące płatności</span>
                {wkrotce.length > 0 ? (
                  <Nadchodzace lista={wkrotce} />
                ) : (
                  <p className="cichy pusto">Brak zaplanowanych płatności w najbliższych dniach</p>
                )}
              </div>
            );
          }

          if (id === 'transakcje') {
            return (
              <div key={id} className="kafelek-kokpitu kafelek-transakcje">
                <div className="kafelek-naglowek">
                  <span className="etykieta-kicker">Ostatnie operacje</span>
                  <button type="button" className="link drobny" onClick={przejdzDoTransakcji}>
                    Wszystkie transakcje ›
                  </button>
                </div>
                <Lista lista={ostatnie.slice(0, 4)} konta={konta} otworz={otworzTransakcje} />
              </div>
            );
          }

          // Własny kafelek użytkownika
          const w = wlasne.find((k) => k.id === id);
          if (w) {
            return <KafelekWlasny key={id} kafelek={w} usun={() => usunWlasny(id)} />;
          }

          return null;
        })}
      </div>

      <div className="kokpit-stopka-akcji">
        <button type="button" className="przycisk-personalizacji" onClick={otworzDostosuj}>
          + Dodaj własny kafelek lub zmień układ
        </button>
      </div>
    </div>
  );
}
