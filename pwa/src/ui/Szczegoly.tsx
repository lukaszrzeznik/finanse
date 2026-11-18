import { kafelekKategorii } from '../lib/kategorie/kafelekKategorii.ts';
import { OczekiwanyZwrot } from './OczekiwanyZwrot.tsx';
import { Wybor } from './Wybor.tsx';
import { useEffect, useState } from 'react';
import type { Transakcja } from '../lib/dane/typy.ts';
import { kwota } from '../lib/format/kwota.ts';
import { ladnaNazwa } from '../lib/format/ladnaNazwa.ts';
import { etykietaSprzedawcy } from '../lib/kategorie/kluczSprzedawcy.ts';
import type { DefinicjaKategorii, IdKategorii } from '../lib/kategorie/typy.ts';

type Props = {
  t: Transakcja;
  waluta?: string;
  usun?: () => Promise<boolean>;
  /** Wybór kategorii; undefined = pozycja bez kategorii (wpływ, przelew własny). */
  kategoria?: { lista: DefinicjaKategorii[]; aktualna: IdKategorii; zmien: (id: IdKategorii) => void };
};

/** Szczegóły transakcji; zmiana kategorii zapamiętuje regułę dla kontrahenta; ręczne pozycje można usunąć (dwa kroki). */
export function Szczegoly({ t, usun, kategoria, waluta = 'PLN' }: Props) {
  const [pewny, setPewny] = useState(false);
  const [blad, setBlad] = useState(false);
  const [zapamietano, setZapamietano] = useState('');

  useEffect(() => {
    if (!pewny) return;
    const id = setTimeout(() => setPewny(false), 4000);
    return () => clearTimeout(id);
  }, [pewny]);

  async function kliknij() {
    if (!usun) return;
    if (!pewny) { setPewny(true); return; }
    if (!(await usun())) { setBlad(true); setPewny(false); }
  }

  return (
    <div className="szczegoly">
      <p className="cichy">{ladnaNazwa(etykietaSprzedawcy(t)) || 'Transakcja'}</p>
      <h2 className={t.kwota < 0 ? 'liczby' : 'plus liczby'}>{kwota(t.kwota,waluta)}</h2>
      <dl><dt>Opis</dt><dd>{t.opis || '—'}</dd><dt>{t.status === 'RĘCZNA' ? 'Data' : 'Data księgowania'}</dt><dd>{t.data}</dd>{t.dataTransakcji && t.dataTransakcji !== t.data && <><dt>Data transakcji</dt><dd>{t.dataTransakcji}</dd></>}{t.dataWaluty && t.dataWaluty !== t.data && <><dt>Data waluty</dt><dd>{t.dataWaluty}</dd></>}<dt>Status</dt><dd>{t.status || '—'}</dd></dl>
      {kategoria && (
        <div className="pole-tekstowe">
          <span className="cichy">Kategoria{t.status !== 'RĘCZNA' && t.kontrahent ? ` (zapamiętam dla: ${t.kontrahent})` : ''}</span>
          <Wybor etykieta="Kategoria transakcji" wartosc={kategoria.aktualna} zmien={(id)=>{kategoria.zmien(id);setZapamietano(t.status==='RĘCZNA'?'Zmieniono kategorię tego wpisu.':t.kontrahent?'Zapamiętano dla tego kontrahenta.':'');}} opcje={kategoria.lista.map(k=>[k.id,k.nazwa])} kafelek={kafelekKategorii(kategoria.lista)}/>
          {zapamietano && <small className="plus" role="status">{zapamietano}</small>}
        </div>
      )}
      <OczekiwanyZwrot t={t}/>
      {usun && <button type="button" className={pewny ? 'niebezpieczny pewny' : 'niebezpieczny'} onClick={kliknij}>{pewny ? 'Na pewno usunąć?' : 'Usuń pozycję'}</button>}
      {blad && <p className="blad" role="alert">Nie udało się usunąć. Spróbuj ponownie.</p>}
    </div>
  );
}
