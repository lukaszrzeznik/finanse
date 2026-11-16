import { kwota } from '../lib/format/kwota.ts';
import { Liczba } from './Liczba.tsx';

type Props = {
  saldo: number;
  poWkrotce: number | null;
  konto: boolean;
  majatekNetto?: number;
};

export function Hero({ saldo, poWkrotce, konto, majatekNetto }: Props) {
  return (
    <section className="hero">
      <div className="hero-etykieta-grupa">
        <p className="cichy">{konto ? 'Płynne saldo wybranego konta' : 'Płynne środki (Gotówka)'}</p>
        {majatekNetto !== undefined && !konto && (
          <span className="odznaka-majatek">
            Majątek Netto: <b className="plus liczby">{kwota(majatekNetto)}</b>
          </span>
        )}
      </div>

      <h1 className="saldo liczby"><Liczba wartosc={saldo} /></h1>

      {poWkrotce !== null && (
        <p className="cichy po">
          Po nadchodzących opłatach i racie: <b className="liczby">{kwota(poWkrotce)}</b>
        </p>
      )}
    </section>
  );
}
