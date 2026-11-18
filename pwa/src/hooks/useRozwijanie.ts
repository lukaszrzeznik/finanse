import { useState } from 'react';

/** Lista z domyślnym limitem pozycji i przełącznikiem „pokaż więcej / mniej”; ukryte = ile pozycji jest schowanych. */
export function useRozwijanie<T>(lista: T[], limit: number) {
  const [rozwinieta, ustaw] = useState(false);
  const widoczne = rozwinieta ? lista : lista.slice(0, limit);
  return { widoczne, ukryte: Math.max(0, lista.length - limit), rozwinieta, przelacz: () => ustaw((r) => !r) };
}
