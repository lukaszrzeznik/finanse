type Props = { ukryte: string[]; nazwa: (id: string) => string; dodaj: (id: string) => void };

/** Lista ukrytych kafelków w trybie edycji: dotknięcie przywraca kafelek na Start. */
export function UkryteKafelki({ ukryte, nazwa, dodaj }: Props) {
  if (ukryte.length === 0) return null;
  return (
    <div className="kafelki-ukryte">
      <span className="cichy">Ukryte, dotknij aby dodać</span>
      <div className="kafelki-ukryte-lista">
        {ukryte.map((id) => (
          <button key={id} type="button" className="odznaka-drobna" onClick={() => dodaj(id)}>+ {nazwa(id)}</button>
        ))}
      </div>
    </div>
  );
}
