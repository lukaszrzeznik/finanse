// Szybki wpis: kwota + kategoria. Pozostałe pola są opcjonalne.
import { useState, type FormEvent } from 'react';
import { dzisIso } from '../lib/gotowka/dzisIso.ts';
import type { NowaPozycja, Rodzaj } from '../lib/gotowka/typy.ts';
import { zSzkicu } from '../lib/gotowka/zSzkicu.ts';
import type { Transakcja } from '../lib/dane/typy.ts';
import type { DefinicjaKategorii, Regula } from '../lib/kategorie/typy.ts';
import { kategoria as rozpoznajKategorie } from '../lib/kategorie/kategoria.ts';
import { kwota as formatujKwote } from '../lib/format/kwota.ts';
import { Segmenty } from './Segmenty.tsx';

const RODZAJE: [Rodzaj, string][] = [['wydatek', 'Wydatek'], ['wplyw', 'Wpływ']];
type Props = { zapisz: (p: NowaPozycja, kategoriaId?: string) => Promise<boolean>; zamknij: () => void; kategorie: DefinicjaKategorii[]; reguly: Regula[]; ostatnie: Transakcja[] };

export function FormularzPozycji({ zapisz, zamknij, kategorie, reguly, ostatnie }: Props) {
 const [rodzaj, setRodzaj] = useState<Rodzaj>('wydatek');
 const [kwota, setKwota] = useState('');
 const [data, setData] = useState(dzisIso);
 const [kontrahent, setKontrahent] = useState('');
 const [opis, setOpis] = useState('');
 const [wybrana, setWybrana] = useState('');
 const [blad, setBlad] = useState('');
 const [trwa, setTrwa] = useState(false);
 const propozycja = rozpoznajKategorie({kontrahent,opis},kategorie,reguly);
 const kategoriaId = kategorie.some(k=>k.id===wybrana) ? wybrana : propozycja;
 const szablony = ostatnie.filter((t,i,a)=>a.findIndex(x=>x.kontrahent === t.kontrahent && x.kategoriaId === t.kategoriaId && x.kwota === t.kwota) === i).slice(0,4);

 async function wyslij(z: FormEvent) {
  z.preventDefault();
  if (trwa) return;
  const wynik = zSzkicu({ rodzaj, kwota, data, kontrahent, opis }, dzisIso());
  if (!wynik.ok) { setBlad(wynik.blad); return; }
  setTrwa(true); setBlad('');
  if (await zapisz(wynik.pozycja, rodzaj === 'wydatek' ? kategoriaId : undefined)) zamknij();
  else { setBlad('Nie udało się zapisać. Spróbuj ponownie.'); setTrwa(false); }
 }

 return <form className="formularz szybki-wpis" onSubmit={wyslij} noValidate>
  <h2>Dodaj gotówkę</h2>
  <Segmenty etykieta="Rodzaj pozycji" opcje={RODZAJE} wartosc={rodzaj} zmien={setRodzaj}/>
  {szablony.length > 0 && <div><p className="etykieta-pola">Powtórz ostatni wpis</p><div className="szybkie-opcje">{szablony.map(t=><button type="button" key={t.id} onClick={()=>{setKwota(Math.abs(t.kwota).toFixed(2).replace('.',','));setKontrahent(t.kontrahent);setOpis(t.opis);setRodzaj(t.kwota<0?'wydatek':'wplyw');setWybrana(rozpoznajKategorie(t,kategorie,reguly));}}>{t.kontrahent || kategorie.find(k=>k.id===t.kategoriaId)?.nazwa || 'Gotówka'} · {formatujKwote(Math.abs(t.kwota))}</button>)}</div></div>}
  <label className="kwota-etykieta"><span className="cichy">Kwota</span><input className="kwota-pole liczby" inputMode="decimal" autoComplete="off" placeholder="0,00" value={kwota} onChange={e=>setKwota(e.target.value)} aria-label="Kwota w złotych"/></label>
  {rodzaj === 'wydatek' && <fieldset className="wybor-kategorii"><legend>Kategoria</legend><div className="szybkie-opcje">{kategorie.map(k=><button type="button" key={k.id} aria-pressed={kategoriaId===k.id} className={kategoriaId===k.id?'wybrana-opcja':''} onClick={()=>setWybrana(k.id)}>{k.nazwa}</button>)}</div></fieldset>}
  <p className="data-wpisu cichy">{data===dzisIso()?'Dzisiaj':new Date(`${data}T12:00:00`).toLocaleDateString('pl-PL')} · {rodzaj==='wydatek' ? kategorie.find(k=>k.id===kategoriaId)?.nazwa : 'Wpływ gotówkowy'}</p>
  <details className="szczegoly-wpisu"><summary>Sklep, opis lub inna data</summary><div className="formularz">
    <input placeholder={rodzaj==='wydatek'?'Gdzie? (opcjonalnie)':'Od kogo? (opcjonalnie)'} maxLength={120} value={kontrahent} onChange={e=>setKontrahent(e.target.value)} aria-label="Kontrahent"/>
    <input placeholder="Opis (opcjonalnie)" maxLength={300} value={opis} onChange={e=>setOpis(e.target.value)} aria-label="Opis"/>
    <input type="date" max={dzisIso()} value={data} onChange={e=>setData(e.target.value)} aria-label="Data"/>
  </div></details>
  {blad && <p className="blad" role="alert">{blad}</p>}
  <button type="submit" className="glowny" disabled={trwa}>{trwa?'Zapisywanie…':'Zapisz'}</button>
 </form>;
}
