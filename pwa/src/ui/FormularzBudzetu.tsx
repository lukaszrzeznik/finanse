// Formularz budżetu kategorii. Walidacja w lib/budzety/zSzkicuBudzetu.ts.
import { kafelekKategorii } from '../lib/kategorie/kafelekKategorii.ts';
import { Wybor } from './Wybor.tsx';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { limitTekst } from '../lib/budzety/limitTekst.ts';
import type { Budzet } from '../lib/budzety/typy.ts';
import { zSzkicuBudzetu } from '../lib/budzety/zSzkicuBudzetu.ts';
import type { DefinicjaKategorii, IdKategorii } from '../lib/kategorie/typy.ts';

type Props = { poczatkowa: IdKategorii | null; kategorie: DefinicjaKategorii[]; budzety: Budzet[]; zapisz: (k: IdKategorii, limit: number | null) => Promise<boolean>; zamknij: () => void };

export function FormularzBudzetu({ poczatkowa, kategorie, budzety, zapisz, zamknij }: Props) {
  const pierwsza = poczatkowa ?? kategorie.find((k) => !budzety.some((b) => b.kategoria === k.id))?.id ?? kategorie[0]?.id ?? '';
  const [kategoria, setKategoria] = useState<IdKategorii>(pierwsza);
  const [limit, setLimit] = useState(() => limitTekst(budzety, pierwsza));
  const [blad, setBlad] = useState('');
  const [trwa, setTrwa] = useState(false);
  const pole = useRef<HTMLInputElement>(null);
  const istnieje = budzety.some((b) => b.kategoria === kategoria);

  useEffect(() => { const t = setTimeout(() => pole.current?.focus({ preventScroll: true }), 80); return () => clearTimeout(t); }, []);

  async function wyslij(z: FormEvent) {
    z.preventDefault();
    const wynik = zSzkicuBudzetu(kategoria, limit, kategorie);
    if (!wynik.ok) { setBlad(wynik.blad); return; }
    setTrwa(true); setBlad('');
    if (await zapisz(wynik.budzet.kategoria, wynik.budzet.limit)) zamknij(); else { setBlad('Nie udało się zapisać. Spróbuj ponownie.'); setTrwa(false); }
  }

  async function usun() {
    setTrwa(true);
    if (await zapisz(kategoria, null)) zamknij(); else { setBlad('Nie udało się usunąć. Spróbuj ponownie.'); setTrwa(false); }
  }

  return (
    <form className="formularz" onSubmit={wyslij} noValidate>
      <h2>Budżet miesięczny</h2>
      <Wybor etykieta="Kategoria" wartosc={kategoria} zmien={(id)=>{setKategoria(id);setLimit(limitTekst(budzety,id));}} opcje={kategorie.map(k=>[k.id,k.nazwa])} kafelek={kafelekKategorii(kategorie)}/>
      <label className="kwota-etykieta">
        <span className="cichy">Limit na miesiąc (zł)</span>
        <input ref={pole} className="kwota-pole liczby" inputMode="decimal" autoComplete="off" placeholder="0" value={limit} onChange={(e) => setLimit(e.target.value)} aria-label="Limit miesięczny w złotych" />
      </label>
      {blad && <p className="blad" role="alert">{blad}</p>}
      <button type="submit" className="glowny" disabled={trwa}>{trwa ? 'Zapisywanie…' : 'Zapisz budżet'}</button>
      {istnieje && <button type="button" className="niebezpieczny" disabled={trwa} onClick={usun}>Usuń budżet</button>}
    </form>
  );
}
