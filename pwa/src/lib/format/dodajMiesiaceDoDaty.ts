/** Data po dodaniu miesięcy, jako "listopad 2048" (po polsku). */
export function dodajMiesiaceDoDaty(dataStart: Date, miesiace: number): string {
  const d = new Date(dataStart);
  d.setMonth(d.getMonth() + miesiace);
  return d.toLocaleDateString('pl-PL', { month: 'long', year: 'numeric' });
}
