type Props = { wartosc: number | null; etykieta: 'm/m' | 'r/r'; zlyWzrost?: boolean };

/** Mała odznaka zmiany w % ("▲ 12% m/m"). Brak danych = nic nie pokazujemy. Dla wydatków wzrost jest zły (zlyWzrost). */
export function OdznakaZmiany({ wartosc, etykieta, zlyWzrost = false }: Props) {
  if (wartosc === null) return null;
  const wzrost = wartosc > 0, spadek = wartosc < 0;
  const klasa = !wzrost && !spadek ? 'odznaka-zmiany' : (wzrost !== zlyWzrost) ? 'odznaka-zmiany dobra' : 'odznaka-zmiany zla';
  return <span className={klasa}>{wzrost ? '▲' : spadek ? '▼' : '•'} {Math.abs(wartosc).toLocaleString('pl-PL')}% {etykieta}</span>;
}
