// Jedna funkcja kwot dla całej aplikacji (Intl nie grupuje 4 cyfr w pl-PL, a chcemy spójnie).
export function kwota(n: number): string {
  if (!Number.isFinite(n)) return '—';
  const zaokraglona = Math.abs(n).toFixed(2);
  const znak = n < 0 && Number(zaokraglona) !== 0 ? '-' : ''; // bez "-0,00"
  const [calosc, ulamek] = zaokraglona.split('.');
  return `${znak}${(calosc ?? '0').replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0')},${ulamek}\u00A0zł`;
}
