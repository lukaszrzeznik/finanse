// Segmentowy przełącznik dowolnych opcji (rodzaj pozycji, gęstość, horyzont...).
type Props<T extends string> = { opcje: [T, string][]; wartosc: T; zmien: (w: T) => void; etykieta: string };

export function Segmenty<T extends string>({ opcje, wartosc, zmien, etykieta }: Props<T>) {
  return (
    <div className="przelacznik" role="radiogroup" aria-label={etykieta}>
      {opcje.map(([w, nazwa]) => (
        <button key={w} type="button" role="radio" aria-checked={wartosc === w} className={wartosc === w ? 'aktywny' : ''} onClick={() => zmien(w)}>{nazwa}</button>
      ))}
    </div>
  );
}
