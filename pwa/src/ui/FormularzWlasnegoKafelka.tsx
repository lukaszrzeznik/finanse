import { useState, type FormEvent } from 'react';
import { czyRodzajKafelka } from '../lib/kafelki/czyRodzajKafelka.ts';
import type { RodzajWlasnegoKafelka, WlasnyKafelek } from '../lib/kafelki/typy.ts';

const liczba = (tekst: string): number | undefined => {
  const n = Number.parseFloat(tekst.replace(',', '.'));
  return Number.isFinite(n) ? n : undefined;
};

/** Dodawanie własnego kafelka (cel, aktywo, notatka); pola formularza żyją tutaj, a gotowy kafelek wraca przez `dodaj`. */
export function FormularzWlasnegoKafelka({ dodaj }: { dodaj: (k: WlasnyKafelek) => void }) {
  const [tytul, setTytul] = useState('');
  const [rodzaj, setRodzaj] = useState<RodzajWlasnegoKafelka>('cel');
  const [aktualna, setAktualna] = useState('');
  const [docelowa, setDocelowa] = useState('');
  const [tekst, setTekst] = useState('');

  const wyslij = (e: FormEvent) => {
    e.preventDefault();
    if (!tytul.trim()) return;
    dodaj({ id: `wlasny-${Date.now()}`, tytul: tytul.trim(), rodzaj, wartoscAktualna: liczba(aktualna) ?? 0, wartoscDocelowa: liczba(docelowa), tekst: tekst.trim() || undefined });
    setTytul(''); setAktualna(''); setDocelowa(''); setTekst('');
  };

  return (
    <details className="szczegoly-wpisu">
      <summary>+ Dodaj własny kafelek (Cel, Aktywo, Notatka)</summary>
      <form className="formularz" onSubmit={wyslij}>
        <label className="pole-tekstowe">
          <span>Nazwa kafelka</span>
          <input type="text" placeholder="np. Poduszka 100k, Portfel IKE, Nowe auto" value={tytul} onChange={(e) => setTytul(e.target.value)} required />
        </label>
        <label className="pole-tekstowe">
          <span>Rodzaj kafelka</span>
          <select value={rodzaj} onChange={(e) => { if (czyRodzajKafelka(e.target.value)) setRodzaj(e.target.value); }}>
            <option value="cel">Cel / Skarbonka (z paskiem postępu)</option>
            <option value="aktywo">Własne Aktywo / Inwestycja</option>
            <option value="notatka">Notatka / Przypomnienie</option>
          </select>
        </label>
        {rodzaj !== 'notatka' && (
          <label className="pole-tekstowe">
            <span>Wartość obecna (PLN)</span>
            <input type="number" placeholder="0" value={aktualna} onChange={(e) => setAktualna(e.target.value)} />
          </label>
        )}
        {rodzaj === 'cel' && (
          <label className="pole-tekstowe">
            <span>Wartość docelowa (PLN)</span>
            <input type="number" placeholder="np. 50000" value={docelowa} onChange={(e) => setDocelowa(e.target.value)} />
          </label>
        )}
        {rodzaj === 'notatka' && (
          <label className="pole-tekstowe">
            <span>Treść notatki</span>
            <textarea placeholder="Twoje zasady lub cele na ten miesiąc..." value={tekst} onChange={(e) => setTekst(e.target.value)} rows={2} />
          </label>
        )}
        <button type="submit" className="link">+ Dodaj ten kafelek</button>
      </form>
    </details>
  );
}
