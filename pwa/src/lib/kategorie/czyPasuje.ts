/** Słowo kluczowe pasuje, gdy tekst zawiera je na początku wyrazu ("restaur" pasuje do "restauracja"). Oba argumenty znormalizowane. */
export function czyPasuje(tekst: string, slowo: string): boolean {
  if (slowo === '') return false;
  return new RegExp(`(^|[^a-z0-9])${slowo.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`).test(tekst);
}
