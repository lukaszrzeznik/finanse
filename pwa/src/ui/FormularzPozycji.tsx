// Formularz ręcznej pozycji (gotówka). Walidacja w lib/gotowka/zSzkicu.ts, tu tylko stan pól.
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { dzisIso } from '../lib/gotowka/dzisIso.ts';
import type { NowaPozycja, Rodzaj } from '../lib/gotowka/typy.ts';
import { zSzkicu } from '../lib/gotowka/zSzkicu.ts';
import { Segmenty } from './Segmenty.tsx';

const RODZAJE: [Rodzaj, string][] = [['wydatek', 'Wydatek'], ['wplyw', 'Wpływ']];

type Props = { zapisz: (p: NowaPozycja) => Promise<boolean>; zamknij: () => void };

export function FormularzPozycji({ zapisz, zamknij }: Props) {
  const [rodzaj, setRodzaj] = useState<Rodzaj>('wydatek');
  const [kwota, setKwota] = useState('');
  const [data, setData] = useState(dzisIso);
  const [kontrahent, setKontrahent] = useState('');
  const [opis, setOpis] = useState('');
  const [blad, setBlad] = useState('');
  const [trwa, setTrwa] = useState(false);
  const pole = useRef<HTMLInputElement>(null);

  useEffect(() => { const t = setTimeout(() => pole.current?.focus({ preventScroll: true }), 80); return () => clearTimeout(t); }, []);

  async function wyslij(z: FormEvent) {
    z.preventDefault();
    const wynik = zSzkicu({ rodzaj, kwota, data, kontrahent, opis }, dzisIso());
    if (!wynik.ok) { setBlad(wynik.blad); return; }
    setTrwa(true); setBlad('');
    if (await zapisz(wynik.pozycja)) zamknij(); else { setBlad('Nie udało się zapisać. Spróbuj ponownie.'); setTrwa(false); }
  }

  return (
    <form className="formularz" onSubmit={wyslij} noValidate>
      <h2>Dodaj gotówkę</h2>
      <Segmenty etykieta="Rodzaj pozycji" opcje={RODZAJE} wartosc={rodzaj} zmien={setRodzaj} />
      <label className="kwota-etykieta">
        <span className="cichy">Kwota</span>
        <input ref={pole} className="kwota-pole liczby" inputMode="decimal" autoComplete="off" placeholder="0,00" value={kwota} onChange={(e) => setKwota(e.target.value)} aria-label="Kwota w złotych" />
      </label>
      <input placeholder={rodzaj === 'wydatek' ? 'Gdzie (np. targ, kiosk)' : 'Od kogo'} maxLength={120} value={kontrahent} onChange={(e) => setKontrahent(e.target.value)} aria-label="Kontrahent" />
      <input placeholder="Opis (opcjonalnie)" maxLength={300} value={opis} onChange={(e) => setOpis(e.target.value)} aria-label="Opis" />
      <input type="date" max={dzisIso()} value={data} onChange={(e) => setData(e.target.value)} aria-label="Data" />
      {blad && <p className="blad" role="alert">{blad}</p>}
      <button type="submit" className="glowny" disabled={trwa}>{trwa ? 'Zapisywanie…' : 'Zapisz'}</button>
    </form>
  );
}
