/** Deterministyczne, płynne linie jak wykres: kolejne krzywe Béziera przesunięte w pionie i lekko zmieniające amplitudę. */
export function liniePrzeplywu(ile = 16, szerokosc = 400, wysokosc = 800): string[] {
  return Array.from({ length: ile }, (_, i) => {
    const y = 60 + (i * (wysokosc - 120)) / (ile - 1);
    const amp = 28 + 26 * Math.sin(i * 0.55);
    const faza = Math.cos(i * 0.4) * 40;
    return `M-20 ${y.toFixed(1)} C ${szerokosc * 0.25 + faza} ${(y - amp).toFixed(1)}, ${szerokosc * 0.6 - faza} ${(y + amp).toFixed(1)}, ${szerokosc + 20} ${(y - amp * 0.4).toFixed(1)}`;
  });
}
