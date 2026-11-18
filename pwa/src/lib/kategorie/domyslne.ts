import { ID_GRUPY_INNE, ID_INNE } from './stale.ts';
import type { DefinicjaKategorii } from './typy.ts';

/**
 * Punkt wyjścia: użytkownik może zmienić nazwy, słowa, kolejność, dodawać i usuwać (poza "Inne", które zbiera resztę).
 * Kolejność to priorytet: transakcja trafia do pierwszej kategorii, której słowo pasuje (np. "medicoversport" przed ogólnym "medicover").
 * Słowa do 3 znaków pasują tylko jako cały wyraz, dłuższe na początku wyrazu.
 */
export const KATEGORIE_DOMYSLNE: DefinicjaKategorii[] = [
  { id: 'jedzenie', grupa: 'g-jedzenie', nazwa: 'Zakupy spożywcze', slowa: ['biedronka', 'lidl', 'żabka', 'carrefour', 'kaufland', 'auchan', 'dino', 'frisco', 'piekarn', 'leclerc', 'eleclerc', 'stokrotka', 'lewiatan', 'intermarche', 'delikatesy'] },
  { id: 'restauracje', grupa: 'g-jedzenie', nazwa: 'Restauracje i kawiarnie', slowa: ['restaur', 'kawiarn', 'cafe', 'pyszne', 'glovo', 'wolt', 'uber eats', 'mcdonald', 'kfc', 'starbucks', 'costa', 'pizza', 'pizzeri', 'sushi', 'burger', 'kebab', 'doner', 'bistro', 'bar', 'pub'] },
  { id: 'sport', grupa: 'g-zdrowie', nazwa: 'Sport i fitness', slowa: ['zdrofit', 'benefit', 'cityfit', 'medicoversport', 'medicover sport', 'silown', 'fitness', 'crossfit', 'basen', 'joga', 'yoga', 'padel', 'squash', 'decathlon'] },
  { id: 'rozrywka', grupa: 'g-czas', nazwa: 'Rozrywka i kluby', slowa: ['kino', 'cinema', 'multikino', 'teatr', 'koncert', 'klub', 'club', 'bilety', 'eventim', 'ebilet', 'kregle', 'bilard', 'escape'] },
  { id: 'transport', grupa: 'g-ruch', nazwa: 'Transport', slowa: ['orlen', 'bp', 'shell', 'uber', 'bolt', 'jakdojade', 'ztm', 'pkp', 'intercity', 'parking', 'epark', 'e-toll', 'autostrad', 'taxi', 'flixbus', 'circle k', 'moya'] },
  { id: 'subskrypcje', grupa: 'g-subskrypcje', nazwa: 'Subskrypcje i oprogramowanie', slowa: ['netflix', 'spotify', 'hbo', 'disney', 'youtube', 'apple', 'google play', 'playstation', 'steam', 'google one', 'icloud', 'chatgpt', 'openai', 'anthropic', 'adobe', 'canva', 'prime', 'fireflies', 'smsplanet', 'notion', 'github', 'zoom', 'dropbox', 'figma', 'vercel'] },
  { id: 'dom', grupa: 'g-dom', nazwa: 'Dom i opłaty', slowa: ['czynsz', 'wynajem', 'upc', 'play', 'orange', 't-mobile', 'internet', 'prąd', 'energa', 'tauron', 'pgnig', 'gaz', 'woda'] },
  { id: 'ubezpieczenia', grupa: 'g-dom', nazwa: 'Ubezpieczenia', slowa: ['ubezpiecz', 'warta', 'pzu', 'allianz', 'generali', 'link4', 'compensa', 'ergo hestia'] },
  { id: 'rozwoj', grupa: 'g-czas', nazwa: 'Rozwój i kursy', slowa: ['kurs', 'szkolen', 'webinar', 'akademia', 'udemy', 'coursera', 'masterclass', 'konferencj', 'mentoring', 'bootcamp', 'audioteka', 'legimi', 'ebook'] },
  { id: 'zdrowie', grupa: 'g-zdrowie', nazwa: 'Zdrowie', slowa: ['apteka', 'doz', 'lekarz', 'medicover', 'luxmed', 'dentyst', 'stomatolog', 'diagnostyka', 'optyk', 'rehabilit'] },
  { id: 'ubrania', grupa: 'g-zakupy', nazwa: 'Ubrania i obuwie', slowa: ['zalando', 'h&m', 'reserved', 'ccc', 'zara', 'sinsay', 'cropp', 'mohito', 'deichmann', 'sportsdirect', 'answear', 'esotiq', 'nike', 'adidas'] },
  { id: 'elektronika', grupa: 'g-zakupy', nazwa: 'Elektronika i sprzęt', slowa: ['media markt', 'media expert', 'mediaexpert', 'x-kom', 'euro rtv agd', 'rtv euro agd', 'morele', 'komputronik', 'neonet'] },
  { id: 'uroda', grupa: 'g-zdrowie', nazwa: 'Drogeria i uroda', slowa: ['rossmann', 'hebe', 'douglas', 'sephora', 'barber', 'fryzjer', 'kosmetycz', 'manicure', 'paznokci'] },
  { id: 'zakupy', grupa: 'g-zakupy', nazwa: 'Zakupy online i inne', slowa: ['allegro', 'amazon', 'empik', 'ikea', 'aliexpress', 'olx', 'leroy', 'castorama', 'jysk', 'pepco', 'tedi'] },
  { id: 'podroze', grupa: 'g-ruch', nazwa: 'Podróże i wypoczynek', slowa: ['hotel', 'booking', 'airbnb', 'nocleg', 'ryanair', 'wizzair', 'trivago', 'expedia', 'hostel', 'pensjonat'] },
  { id: 'osoby', grupa: 'g-przelewy', nazwa: 'Przelewy do osób', slowa: ['przelew na telefon', 'przelew blik', 'przelew p2p', 'blik p2p'] },
  { id: ID_INNE, grupa: ID_GRUPY_INNE, nazwa: 'Inne', slowa: [] },
];
