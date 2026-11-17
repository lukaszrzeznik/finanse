/** Słowo kluczowe pasuje, gdy tekst zawiera je na początku wyrazu ("restaur" pasuje do "restauracja"). Krótkie słowa (do 3 znaków) muszą być całym wyrazem ("bar" nie pasuje do "barber"). Oba argumenty znormalizowane. */
export function czyPasuje(tekst: string, slowo: string): boolean {
  if (slowo === '') return false;
  const wzorzec = slowo.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(^|[^a-z0-9])${wzorzec}${slowo.length <= 3 ? '($|[^a-z0-9])' : ''}`).test(tekst);
}
