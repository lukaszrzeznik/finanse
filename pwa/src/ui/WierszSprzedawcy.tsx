import { kafelekKategorii } from '../lib/kategorie/kafelekKategorii.ts';
import { kwota } from '../lib/format/kwota.ts';
import { nazwaKategorii } from '../lib/kategorie/nazwaKategorii.ts';
import type { DefinicjaKategorii, GrupaSprzedawcy } from '../lib/kategorie/typy.ts';
import { Wybor } from './Wybor.tsx';

type Props = {
  grupa: GrupaSprzedawcy;
  kategorie: DefinicjaKategorii[];
  /** Zapisuje decyzję użytkownika jako regułę (działa wstecz i na przyszłość). */
  wybierz: (klucz: string, kategoria: string) => void;
  /** `auto`: kategoria już działa (nauczona), `nieznany`: tylko podpowiedź do przyjęcia, nic nie jest jeszcze zapisane. */
  stan: 'auto' | 'nieznany';
};

/** Jeden sprzedawca: ile wydatków, na jaką kwotę, skąd podpowiedź, wybór kategorii i szybkie zatwierdzenie podpowiedzi. */
export function WierszSprzedawcy({ grupa, kategorie, wybierz, stan }: Props) {
  const { klucz, etykieta, ile, suma, kategoria, powod } = grupa;
  return (
    <li className="regula-wiersz">
      <span className="opis"><b>{etykieta || klucz}</b><small className="cichy">{ile}× · {kwota(suma)}{powod ? ` · ${powod}` : ''}</small></span>
      <Wybor etykieta={`Kategoria dla ${etykieta || klucz}`} wartosc={stan === 'auto' ? (kategoria ?? '') : ''} zmien={(id) => wybierz(klucz, id)} opcje={kategorie.map((k): [string, string] => [k.id, k.nazwa])} kafelek={kafelekKategorii(kategorie)} />
      {kategoria && <button type="button" className="link drobny" onClick={() => wybierz(klucz, kategoria)} aria-label={`${stan === 'auto' ? 'Zatwierdź' : 'Przyjmij'}: ${etykieta || klucz} jako ${nazwaKategorii(kategorie, kategoria)}`}>{stan === 'auto' ? 'Zatwierdź' : `Przyjmij: ${nazwaKategorii(kategorie, kategoria)}`}</button>}
    </li>
  );
}
