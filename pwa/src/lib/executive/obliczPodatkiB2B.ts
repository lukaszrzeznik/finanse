import type { ProfilB2B, WynikPodatkowB2B } from './typy.ts';

export function obliczPodatkiB2B(
  dochodNettoFaktury: number,
  profil: ProfilB2B,
  dataOdniesienia = new Date(),
): WynikPodatkowB2B {
  const stawkaPodatku =
    profil.formaOpodatkowania === 'ryczalt_12'
      ? 0.12
      : profil.formaOpodatkowania === 'ryczalt_8_5'
      ? 0.085
      : profil.formaOpodatkowania === 'liniowy_19'
      ? 0.19
      : 0.12;

  const podatekDochodowy = Math.round(dochodNettoFaktury * stawkaPodatku);
  const kwotaVat = Math.round(dochodNettoFaktury * (profil.stawkaVat / 100));
  const zus = Math.round(profil.miesiecznyZus);

  const calkowityBuforSkarbowki = kwotaVat + podatekDochodowy + zus;
  const prawdziweCzystePieniadze = Math.max(0, dochodNettoFaktury - podatekDochodowy - zus);

  // Termin podatku dochodowego i ZUS (20. dzień miesiąca)
  const dzienMiesiaca = dataOdniesienia.getDate();
  let dniDoPrzelewu = 20 - dzienMiesiaca;
  if (dniDoPrzelewu < 0) {
    const dniWMiesiacu = new Date(
      dataOdniesienia.getFullYear(),
      dataOdniesienia.getMonth() + 1,
      0,
    ).getDate();
    dniDoPrzelewu = dniWMiesiacu - dzienMiesiaca + 20;
  }

  return {
    dochodFakturyNetto: dochodNettoFaktury,
    kwotaVat,
    podatekDochodowy,
    zus,
    calkowityBuforSkarbowki,
    prawdziweCzystePieniadze,
    dniDoPrzelewuPodatkowego: dniDoPrzelewu,
  };
}
