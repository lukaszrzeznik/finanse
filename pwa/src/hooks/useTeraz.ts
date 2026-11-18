import { useEffect, useState } from 'react';

/** Bieżąca chwila odświeżana co minutę (podpisy typu „dziś 06:12”, „za 3 dni”). */
export function useTeraz(): Date {
  const [teraz, ustawTeraz] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => ustawTeraz(new Date()), 60_000);
    return () => clearInterval(t);
  }, []);
  return teraz;
}
