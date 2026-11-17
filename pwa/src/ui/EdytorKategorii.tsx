// Edytor kategorii w szufladzie: lista (kolejność = priorytet) i formularz jednej kategorii.
import { useState } from 'react';
import { ID_INNE } from '../lib/kategorie/stale.ts';
import type { DefinicjaGrupy, DefinicjaKategorii, IdKategorii } from '../lib/kategorie/typy.ts';
import { FormularzKategorii } from './FormularzKategorii.tsx';
import { ListaKategorii } from './ListaKategorii.tsx';

type Props = { kategorie: DefinicjaKategorii[]; grupy: DefinicjaGrupy[]; zapisz: (k: DefinicjaKategorii[]) => void; przywroc: () => void };

export function EdytorKategorii({ kategorie, grupy, zapisz, przywroc }: Props) {
  const [edytowana, setEdytowana] = useState<{ id: IdKategorii | null } | null>(null);
  const bez = (id: IdKategorii) => kategorie.filter((k) => k.id !== id);

  function przesun(id: IdKategorii, kierunek: -1 | 1) {
    const ruchome = kategorie.filter((k) => k.id !== ID_INNE);
    const i = ruchome.findIndex((k) => k.id === id), j = i + kierunek;
    if (i < 0 || j < 0 || j >= ruchome.length) return;
    const a = ruchome[i], b = ruchome[j];
    if (!a || !b) return;
    ruchome[i] = b;
    ruchome[j] = a;
    zapisz([...ruchome, ...kategorie.filter((k) => k.id === ID_INNE)]);
  }

  if (edytowana === null) return <ListaKategorii kategorie={kategorie} grupy={grupy} edytuj={(id) => setEdytowana({ id })} przesun={przesun} przywroc={przywroc} />;
  const aktualna = kategorie.find((k) => k.id === edytowana.id) ?? null;
  return (
    <FormularzKategorii key={edytowana.id ?? 'nowa'} poczatkowa={aktualna} kategorie={kategorie} grupy={grupy} wroc={() => setEdytowana(null)}
      usun={aktualna ? () => { zapisz(bez(aktualna.id)); setEdytowana(null); } : null}
      zapisz={(k) => {
        const jest = kategorie.some((x) => x.id === k.id);
        const inne = kategorie.filter((x) => x.id === ID_INNE);
        zapisz(jest ? kategorie.map((x) => (x.id === k.id ? k : x)) : [...kategorie.filter((x) => x.id !== ID_INNE), k, ...inne]);
        setEdytowana(null);
      }} />
  );
}
