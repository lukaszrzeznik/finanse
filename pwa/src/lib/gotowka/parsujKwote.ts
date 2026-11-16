/** "12,50", "12.5", "1 234,56" -> liczba dodatnia (max 2 miejsca); inaczej null. */
export function parsujKwote(tekst: string): number | null {
  const surowa = tekst.replace(/[\s\u00A0]/g, '').replace(',', '.');
  if (!/^\d+(\.\d{1,2})?$/.test(surowa)) return null;
  return Math.round(Number(surowa) * 100) / 100;
}
