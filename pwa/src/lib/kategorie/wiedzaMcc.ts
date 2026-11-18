import type { IdKategorii } from './typy.ts';

export type WpisMcc = { kategoria: IdKategorii; rodzaj: string; kody: string[]; zakresy?: [number, number][] };

/**
 * Kody MCC (ISO 18245) rodzajów działalności sprzedawcy -> kategoria. Źródłem jest bank (płatności kartą), więc to pewniejszy sygnał niż nazwa.
 * Służą wyłącznie do PODPOWIEDZI w „Do rozstrzygnięcia”; działają tylko dla kategorii, które istnieją w ustawieniach (po id).
 * Kolejność to priorytet (pierwszy pasujący wpis wygrywa); `zakresy` są włącznie.
 */
export const WIEDZA_MCC: WpisMcc[] = [
  { kategoria: 'jedzenie', rodzaj: 'sklep spożywczy', kody: ['5411', '5422', '5441', '5451', '5462', '5499', '5921'] },
  { kategoria: 'kluby-nocne', rodzaj: 'bar lub klub', kody: ['5813'] },
  { kategoria: 'restauracje', rodzaj: 'restauracja lub fast food', kody: ['5811', '5812', '5814'] },
  { kategoria: 'paliwo', rodzaj: 'stacja paliw', kody: ['5541', '5542', '5983'] },
  { kategoria: 'transport', rodzaj: 'transport lub parking', kody: ['4111', '4112', '4121', '4131', '4784', '7523', '7512'] },
  { kategoria: 'podroze', rodzaj: 'podróże lub nocleg', kody: ['4411', '4511', '4722', '7011', '7012'], zakresy: [[3000, 3299], [3500, 3999]] },
  { kategoria: 'sauna-i-wellness', rodzaj: 'spa lub wellness', kody: ['7298'] },
  { kategoria: 'sport', rodzaj: 'klub sportowy lub sprzęt', kody: ['7941', '7997', '5941'] },
  { kategoria: 'rozrywka', rodzaj: 'kino lub rozrywka', kody: ['7832', '7922', '7929', '7932', '7933', '7991', '7996', '7999', '7841'] },
  { kategoria: 'subskrypcje', rodzaj: 'treści cyfrowe lub streaming', kody: ['5815', '5816', '5817', '5818', '4899', '5734', '7372'] },
  { kategoria: 'rozwoj', rodzaj: 'szkoła lub kurs', kody: ['8211', '8220', '8241', '8244', '8249', '8299', '5942'] },
  { kategoria: 'zdrowie', rodzaj: 'apteka lub opieka zdrowotna', kody: ['5912', '5122', '8011', '8021', '8031', '8041', '8042', '8043', '8049', '8050', '8062', '8071', '8099'] },
  { kategoria: 'uroda', rodzaj: 'uroda lub kosmetyki', kody: ['7230', '5977', '7231'] },
  { kategoria: 'ubrania', rodzaj: 'sklep odzieżowy', kody: ['5611', '5621', '5631', '5641', '5651', '5661', '5681', '5691', '5697', '5698', '5699', '5948'] },
  { kategoria: 'elektronika', rodzaj: 'elektronika lub komputery', kody: ['5732', '5733', '5045', '5946', '5065'] },
  { kategoria: 'ubezpieczenia', rodzaj: 'ubezpieczenie', kody: ['6300', '6381', '6399'] },
  { kategoria: 'dom', rodzaj: 'media, telekomunikacja lub opłata', kody: ['4900', '4814', '4812', '4816', '6513', '9311'] },
  { kategoria: 'zakupy', rodzaj: 'dom handlowy, wyposażenie lub sklep różny', kody: ['5311', '5310', '5399', '5200', '5712', '5719', '5722', '5945', '5947', '5964', '5965', '5969', '5999'] },
];
