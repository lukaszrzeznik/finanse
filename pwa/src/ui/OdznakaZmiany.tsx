type Props = { wartosc: number | null; etykieta: string; zlyWzrost?: boolean; jednostka?: '%' | 'pp' };

/** Mała odznaka zmiany ("▲ 12% m/m", dla stopy "▲ 2,1 pp t/t"). Brak danych = nic nie pokazujemy. Dla wydatków wzrost jest zły (zlyWzrost). */
export function OdznakaZmiany({ wartosc, etykieta, zlyWzrost = false, jednostka = '%' }: Props) {
  if (wartosc === null) return null;
  const wzrost = wartosc > 0, spadek = wartosc < 0;
  const klasa = !wzrost && !spadek ? 'odznaka-zmiany' : (wzrost !== zlyWzrost) ? 'odznaka-zmiany dobra' : 'odznaka-zmiany zla';
  const liczba = Math.abs(wartosc).toLocaleString('pl-PL');
  return <span className={klasa}>{wzrost ? '▲' : spadek ? '▼' : '•'} {liczba}{jednostka === '%' ? '%' : ' pp'} {etykieta}</span>;
}
