import { ID_INNE } from './stale.ts';
import type { DefinicjaKategorii } from './typy.ts';

/** Punkt wyjścia: użytkownik może zmienić nazwy, słowa, kolejność, dodawać i usuwać (poza "Inne", które zbiera resztę). */
export const KATEGORIE_DOMYSLNE: DefinicjaKategorii[] = [
  { id: 'jedzenie', nazwa: 'Jedzenie', slowa: ['biedronka', 'lidl', 'żabka', 'carrefour', 'kaufland', 'pyszne', 'glovo', 'wolt', 'restaur', 'kawiarn', 'starbucks', 'mcdonald', 'kfc'] },
  { id: 'transport', nazwa: 'Transport', slowa: ['orlen', 'bp', 'shell', 'uber', 'bolt', 'jakdojade', 'ztm', 'pkp', 'intercity', 'parking', 'e-toll', 'autostrad'] },
  { id: 'dom', nazwa: 'Dom', slowa: ['czynsz', 'wynajem', 'upc', 'play', 'orange', 't-mobile', 'internet', 'prąd', 'energa', 'tauron', 'pgnig', 'gaz', 'woda', 'ubezpiecz'] },
  { id: 'subskrypcje', nazwa: 'Subskrypcje', slowa: ['netflix', 'spotify', 'hbo', 'disney', 'youtube', 'apple', 'google one', 'icloud', 'chatgpt', 'openai', 'adobe', 'canva', 'prime'] },
  { id: 'zdrowie-sport', nazwa: 'Zdrowie i sport', slowa: ['apteka', 'doz', 'rossmann', 'hebe', 'zdrofit', 'benefit', 'cityfit', 'lekarz', 'medicover', 'luxmed', 'dentyst'] },
  { id: 'zakupy', nazwa: 'Zakupy', slowa: ['zalando', 'allegro', 'amazon', 'empik', 'media markt', 'x-kom', 'ikea', 'decathlon', 'reserved', 'h&m', 'ccc', 'aliexpress'] },
  { id: ID_INNE, nazwa: 'Inne', slowa: [] },
];
