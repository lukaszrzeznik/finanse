// Parsery odpowiedzi API Enable Banking: nieznany JSON -> typy. Brak wymaganego pola = null / pominięcie.
import { jestObiekt, liczba, lista, tekst, wObiekcie } from './guardy.ts';
import type { Konto, Saldo, Sesja, StronaTransakcji, Transakcja } from './eb-typy.ts';

function parsujKonto(x: unknown): Konto | null {
  if (typeof x === 'string') return { uid: x, ibanKoniec: null, nazwa: null, waluta: null, identificationHash: null };
  const uid = tekst(wObiekcie(x, 'uid'));
  if (uid === null) return null;
  const iban = tekst(wObiekcie(wObiekcie(x, 'account_id'), 'iban'));
  return { uid, ibanKoniec: iban === null ? null : iban.slice(-4), nazwa: tekst(wObiekcie(x, 'name')), waluta: tekst(wObiekcie(x, 'currency')), identificationHash: tekst(wObiekcie(x, 'identification_hash')) };
}

export function parsujSesje(json: unknown): Sesja | null {
  const id = tekst(wObiekcie(json, 'session_id'));
  const bank = tekst(wObiekcie(wObiekcie(json, 'aspsp'), 'name'));
  const kraj = tekst(wObiekcie(wObiekcie(json, 'aspsp'), 'country'));
  const wazneDo = tekst(wObiekcie(wObiekcie(json, 'access'), 'valid_until'));
  if (id === null || bank === null || kraj === null || wazneDo === null) return null;
  const hashe = new Map(lista(wObiekcie(json, 'accounts_data')).flatMap((a): [string, string][] => {
    const uid = tekst(wObiekcie(a, 'uid')), hash = tekst(wObiekcie(a, 'identification_hash'));
    return uid !== null && hash !== null ? [[uid, hash]] : [];
  }));
  const konta = lista(wObiekcie(json, 'accounts')).map(parsujKonto).filter((k): k is Konto => k !== null).map((k) => ({ ...k, identificationHash: k.identificationHash ?? hashe.get(k.uid) ?? null }));
  return { id, bank, kraj, wazneDo, konta };
}

const KOLEJNOSC_SALD = ['CLBD', 'ITBD', 'XPCD', 'CLAV', 'ITAV'];

export function parsujSaldo(json: unknown): Saldo | null {
  const salda: Saldo[] = [];
  for (const b of lista(wObiekcie(json, 'balances'))) {
    const kwota = liczba(wObiekcie(wObiekcie(b, 'balance_amount'), 'amount'));
    const waluta = tekst(wObiekcie(wObiekcie(b, 'balance_amount'), 'currency'));
    const typ = tekst(wObiekcie(b, 'balance_type'));
    if (kwota !== null && waluta !== null && typ !== null) salda.push({ kwota, waluta, typ, data: tekst(wObiekcie(b, 'reference_date')) });
  }
  const ranga = (s: Saldo): number => (KOLEJNOSC_SALD.includes(s.typ) ? KOLEJNOSC_SALD.indexOf(s.typ) : 99);
  return [...salda].sort((a, b) => ranga(a) - ranga(b))[0] ?? null;
}

/** MCC jako 4 cyfry (bank bywa podaje liczbę lub tekst, czasem bez zer wiodących); cokolwiek innego to brak. */
export function parsujMcc(wartosc: unknown): string | null {
  const surowy = typeof wartosc === 'number' && Number.isInteger(wartosc) ? String(wartosc) : tekst(wartosc);
  const cyfry = surowy?.trim() ?? '';
  return /^\d{1,4}$/.test(cyfry) && Number(cyfry) > 0 ? cyfry.padStart(4, '0') : null;
}

function parsujTransakcje(x: unknown): Transakcja | null {
  const kwota = liczba(wObiekcie(wObiekcie(x, 'transaction_amount'), 'amount'));
  const waluta = tekst(wObiekcie(wObiekcie(x, 'transaction_amount'), 'currency'));
  const data = tekst(wObiekcie(x, 'booking_date')) ?? tekst(wObiekcie(x, 'value_date')) ?? tekst(wObiekcie(x, 'transaction_date'));
  if (kwota === null || waluta === null || data === null) return null;
  const wskaznik = tekst(wObiekcie(x, 'credit_debit_indicator'));
  const obciazenie = wskaznik === 'DBIT';
  const kontrahent = tekst(wObiekcie(wObiekcie(x, obciazenie ? 'creditor' : 'debtor'), 'name'));
  const opis = lista(wObiekcie(x, 'remittance_information')).map(tekst).filter((t): t is string => t !== null).join(' ') || tekst(wObiekcie(x, 'note'));
  return {
    klucz: tekst(wObiekcie(x, 'entry_reference')) ?? tekst(wObiekcie(x, 'transaction_id')),
    data: data.slice(0, 10),
    dataTransakcji: tekst(wObiekcie(x, 'transaction_date'))?.slice(0, 10) ?? null,
    dataWaluty: tekst(wObiekcie(x, 'value_date'))?.slice(0, 10) ?? null,
    mcc: parsujMcc(wObiekcie(x, 'merchant_category_code')),
    kwota: wskaznik === null ? kwota : obciazenie ? -Math.abs(kwota) : Math.abs(kwota),
    waluta,
    kontrahent,
    opis,
    status: tekst(wObiekcie(x, 'status')) ?? 'BOOK',
  };
}

export function parsujStroneTransakcji(json: unknown): StronaTransakcji {
  const transakcje = lista(wObiekcie(json, 'transactions')).map(parsujTransakcje).filter((t): t is Transakcja => t !== null);
  return { transakcje, dalej: jestObiekt(json) ? tekst(json['continuation_key']) : null };
}
