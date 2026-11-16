import { kwota } from '../lib/format/kwota.ts';
import { Liczba } from './Liczba.tsx';

type Props = { saldo: number; poWkrotce: number | null; konto: boolean };

export function Hero({ saldo, poWkrotce, konto }: Props) {
  return (
    <section className="hero">
      <p className="cichy">{konto ? 'Saldo konta' : 'Łączne saldo'}</p>
      <h1 className="saldo liczby"><Liczba wartosc={saldo} /></h1>
      {poWkrotce !== null && <p className="cichy po">Po nadchodzących płatnościach: <b className="liczby">{kwota(poWkrotce)}</b></p>}
    </section>
  );
}
