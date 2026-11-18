import { ID_GRUPY_INNE } from './stale.ts';
import type { DefinicjaGrupy } from './typy.ts';

/** Kilka głównych grup; każda kategoria (podkategoria) należy do jednej z nich. Można zmieniać nazwy, dodawać i usuwać (poza "Inne"). */
export const GRUPY_DOMYSLNE: DefinicjaGrupy[] = [
  { id: 'g-jedzenie', nazwa: 'Jedzenie' },
  { id: 'g-dom', nazwa: 'Dom i rachunki' },
  { id: 'g-subskrypcje', nazwa: 'Subskrypcje i usługi' },
  { id: 'g-zdrowie', nazwa: 'Zdrowie i sport' },
  { id: 'g-zakupy', nazwa: 'Zakupy' },
  { id: 'g-ruch', nazwa: 'Transport i podróże' },
  { id: 'g-czas', nazwa: 'Rozwój i rozrywka' },
  { id: 'g-przelewy', nazwa: 'Przelewy i rozliczenia' },
  { id: ID_GRUPY_INNE, nazwa: 'Inne' },
];
