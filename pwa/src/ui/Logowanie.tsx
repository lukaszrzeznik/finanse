import { useState, type FormEvent } from 'react';
import { klient } from '../lib/klient/klient.ts';
import { komunikatBledu } from '../lib/klient/komunikatBledu.ts';
import { maKlucz } from '../lib/klient/maKlucz.ts';
import { PoleHasla } from './PoleHasla.tsx';
import { TloLogowania } from './TloLogowania.tsx';

export function Logowanie() {
  const [email, setEmail] = useState('');
  const [haslo, setHaslo] = useState('');
  const [blad, setBlad] = useState('');
  const [trwa, setTrwa] = useState(false);

  async function wyslij(z: FormEvent) {
    z.preventDefault();
    if (!klient) return;
    setTrwa(true); setBlad('');
    const { error } = await klient.auth.signInWithPassword({ email, password: haslo });
    if (error) setBlad(komunikatBledu(error.code));
    setTrwa(false);
  }

  return (
    <main className="logowanie-ekran">
      <TloLogowania />
      <section className="logowanie" aria-labelledby="logowanie-tytul">
        <img className="logowanie-znak" src="/icon.svg" alt="" width="44" height="44" />
        <h1 id="logowanie-tytul">finanse</h1>
        <p className="logowanie-opis">Twoje konta w jednym miejscu.</p>
        {maKlucz() ? (
          <form onSubmit={wyslij}>
            <input type="email" required placeholder="E-mail" aria-label="E-mail" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />
            <PoleHasla wartosc={haslo} zmien={setHaslo} />
            <button type="submit" className="glowny" disabled={trwa}>{trwa ? 'Logowanie…' : 'Zaloguj'}</button>
            {blad && <p className="blad" role="alert">{blad}</p>}
          </form>
        ) : <p className="blad">Brak VITE_SUPABASE_ANON_KEY w pwa/.env.local.</p>}
      </section>
    </main>
  );
}
