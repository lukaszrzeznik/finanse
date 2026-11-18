import type { IdKategorii } from './typy.ts';

export type WpisWiedzy = { kategoria: IdKategorii; rodzaj: string; slowa: string[] };

/**
 * Wbudowana wiedza o sprzedawcach: z niej biorą się PODPOWIEDZI w „Do rozstrzygnięcia” (nic nie jest stosowane samo, decyzję zatwierdzasz Ty).
 * Dotyczy tylko kategorii, które istnieją w Twoich ustawieniach (po id); nie zmienia Twoich słów kluczowych ani reguł.
 * Słowa jak w kategoriach: do 3 znaków pasują jako cały wyraz, dłuższe na początku wyrazu; bez ogonków i wielkich liter.
 * Kolejność to priorytet (pierwszy pasujący wpis wygrywa).
 */
export const WIEDZA_SPRZEDAWCOW: WpisWiedzy[] = [
  { kategoria: 'osoby', rodzaj: 'przelew BLIK na telefon', slowa: ['przelew blik na telefon', 'blik na telefon'] },
  { kategoria: 'sauna-i-wellness', rodzaj: 'termy, sauna lub wellness', slowa: ['termy', 'aquapark', 'spa', 'sauna', 'wellness', 'masaz', 'solarium'] },
  { kategoria: 'sport', rodzaj: 'siłownia lub fitness', slowa: ['endorfina', 'fitness', 'crossfit', 'silown', 'zdrofit', 'cityfit', 'calypso', 'gym', 'squash', 'padel', 'basen', 'joga', 'yoga'] },
  { kategoria: 'kluby-nocne', rodzaj: 'klub', slowa: ['klub', 'club', 'disco', 'dyskoteka'] },
  { kategoria: 'rozrywka', rodzaj: 'kino lub rozrywka', slowa: ['helios', 'cinema city', 'multikino', 'kino', 'kregielnia', 'kregle', 'bilard', 'escape room', 'teatr', 'koncert', 'eventim', 'ebilet'] },
  { kategoria: 'restauracje', rodzaj: 'restauracja lub kawiarnia', slowa: ['kfd', 'kfc', 'mcdonald', 'makaroniarze', 'gastro', 'pizz', 'kebab', 'burger', 'sushi', 'bistro', 'kawiarn', 'cukiern', 'lodziarn', 'paczkarnia', 'restaur', 'pierogarn', 'przystanek azja'] },
  { kategoria: 'subskrypcje', rodzaj: 'aplikacja lub subskrypcja', slowa: ['1password', 'tinder', 'g2a', 'spotify', 'netflix', 'dropbox', 'github', 'openai', 'icloud', 'google one', 'canva', 'notion'] },
  { kategoria: 'rozwoj', rodzaj: 'szkolenie lub kurs', slowa: ['szkolen', 'kurs', 'webinar', 'akademia', 'poradnik', 'masterclass'] },
  { kategoria: 'ubrania', rodzaj: 'sklep odzieżowy', slowa: ['lpp', 'massimo dutti', 'new yorker', 'under seoul', 'reserved', 'cropp', 'sinsay', 'mohito', 'zara', 'h&m', 'pull&bear', 'bershka', 'stradivarius', 'deichmann', 'ccc'] },
  { kategoria: 'zdrowie', rodzaj: 'zdrowie i suplementy', slowa: ['iherb', 'apteka', 'suplement', 'vitamin', 'diagnostyka', 'przychodnia'] },
  { kategoria: 'uroda', rodzaj: 'uroda', slowa: ['salon urody', 'fryzjer', 'barber', 'kosmetycz', 'rossmann', 'hebe', 'douglas'] },
  { kategoria: 'paliwo', rodzaj: 'stacja paliw', slowa: ['orlen', 'bp', 'shell', 'circle k', 'moya', 'stacja paliw', 'lotos'] },
  { kategoria: 'transport', rodzaj: 'transport lub auto', slowa: ['auto-test', 'stacja kontroli', 'przeglad', 'parking', 'bolt', 'uber', 'taxi', 'autostrad', 'myjnia'] },
  { kategoria: 'podroze', rodzaj: 'podróż lub park narodowy', slowa: ['tpn', 'park narodowy', 'tatrzanski', 'hotel', 'nocleg', 'booking', 'airbnb', 'ryanair', 'wizzair'] },
  { kategoria: 'dom', rodzaj: 'opłata lub raport kredytowy', slowa: ['bik', 'biuro informacji kredytowej'] },
  { kategoria: 'zakupy', rodzaj: 'sklep z wyposażeniem lub internetowy', slowa: ['homla', 'allegro', 'erli', 'temu', 'ikea', 'empik', 'aliexpress'] },
];
