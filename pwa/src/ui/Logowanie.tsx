import { useState, type FormEvent } from 'react';
import { klient } from '../lib/klient/klient.ts';
import { komunikatBledu } from '../lib/klient/komunikatBledu.ts';
import { maKlucz } from '../lib/klient/maKlucz.ts';

export function Logowanie({ demo }: { demo: () => void }) {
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
    <main className="logowanie">
      <h1>finanse</h1>
      <p className="cichy">Twoje konta w jednym miejscu.</p>
      {maKlucz() ? (
        <form onSubmit={wyslij}>
          <input type="email" required placeholder="E-mail" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input type="password" required placeholder="Hasło" autoComplete="current-password" value={haslo} onChange={(e) => setHaslo(e.target.value)} />
          <button type="submit" className="glowny" disabled={trwa}>{trwa ? 'Logowanie…' : 'Zaloguj'}</button>
          {blad && <p className="blad" role="alert">{blad}</p>}
        </form>
      ) : <p className="blad">Brak VITE_SUPABASE_ANON_KEY w pwa/.env.local.</p>}
      <button type="button" className="link" onClick={demo}>Tryb demo (dane testowe)</button>
    </main>
  );
}
