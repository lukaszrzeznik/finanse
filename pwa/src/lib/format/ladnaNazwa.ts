/** Nazwę pisaną samymi wielkimi literami (jak w banku) zamienia na zwykłą ("JAN KOWALSKI" -> "Jan Kowalski"); resztę zostawia. */
export const ladnaNazwa = (s: string): string => {
  const t = s.trim();
  return t !== '' && t === t.toLocaleUpperCase('pl') && t !== t.toLocaleLowerCase('pl') ? t.toLocaleLowerCase('pl').replace(/(^|[\s-])(\p{L})/gu, (_, p: string, l: string) => p + l.toLocaleUpperCase('pl')) : t;
};
