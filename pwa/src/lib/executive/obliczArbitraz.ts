import type { WynikArbitrazu } from './typy.ts';

export function obliczArbitraz(
  oprocentowanieKredytu = 7.4,
  oczekiwanaStopaETF = 8.5,
): WynikArbitrazu {
  // Zysk z nadpłaty kredytu jest wolny od podatku Belki (19%).
  // Żeby uzyskać taki sam zysk na giełdzie po podatku, stopa brutto musi być wyższa:
  const ekwiwalentGieldowyBrutto =
    Math.round((oprocentowanieKredytu / (1 - 0.19)) * 10) / 10;

  // Realna stopa ETF po podatku Belki
  const realnaStopaETFPoBelce =
    Math.round(oczekiwanaStopaETF * (1 - 0.19) * 10) / 10;

  const przewagaNadplatyProcent =
    Math.round((oprocentowanieKredytu - realnaStopaETFPoBelce) * 10) / 10;

  let rekomendacja: 'nadplacaj_kredyt' | 'inwestuj_rynek' | 'balans' = 'nadplacaj_kredyt';
  let uzasadnienie = '';

  if (oprocentowanieKredytu >= 6.5) {
    rekomendacja = 'nadplacaj_kredyt';
    uzasadnienie = `Nadpłata kredytu daje gwarantowane ${oprocentowanieKredytu}% netto bez ryzyka. Aby pobić ten wynik na giełdzie, Twój ETF musiałby zarabiać ponad ${ekwiwalentGieldowyBrutto}% brutto rocznie przed podatkiem Belki.`;
  } else if (oprocentowanieKredytu <= 4.5) {
    rekomendacja = 'inwestuj_rynek';
    uzasadnienie = `Niski koszt długu (${oprocentowanieKredytu}%). Historyczna rentowność rynku po podatku (${realnaStopaETFPoBelce}%) przewyższa koszt kredytu.`;
  } else {
    rekomendacja = 'balans';
    uzasadnienie = `Stopy w strefie równowagi. Optymalna strategia to model 50/50: połowa nadwyżki w nadpłatę, połowa w rynek.`;
  }

  return {
    oprocentowanieKredytu,
    ekwiwalentGieldowyBrutto,
    oczekiwanaStopaETF,
    realnaStopaETFPoBelce,
    przewagaNadplatyProcent,
    rekomendacja,
    uzasadnienie,
  };
}
