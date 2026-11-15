import { test } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { podpiszJwt } from '../supabase/functions/_shared/jwt.ts';
import { parsujSaldo, parsujSesje, parsujStroneTransakcji } from '../supabase/functions/_shared/eb-parse.ts';
import { nadajKlucze } from '../supabase/functions/_shared/klucz.ts';

const { privateKey, publicKey } = crypto.generateKeyPairSync("rsa", { modulusLength: 2048 });
const pem = privateKey.export({ type: "pkcs8", format: "pem" }).toString();

test("JWT RS256 jest poprawnie podpisany (weryfikacja kluczem publicznym)", async () => {
  const jwt = await podpiszJwt("app-id", pem, 1_800_000_000);
  const [h, p, s] = jwt.split(".");
  assert.ok(h && p && s);
  assert.equal(crypto.verify("RSA-SHA256", Buffer.from(`${h}.${p}`), publicKey, Buffer.from(s, "base64url")), true);
  assert.deepEqual(JSON.parse(Buffer.from(h, "base64url").toString()), { typ: "JWT", alg: "RS256", kid: "app-id" });
  assert.equal(JSON.parse(Buffer.from(p, "base64url").toString()).aud, "api.enablebanking.com");
});

test('sesja: konta jako obiekty i jako same uid, brak pól -> null', () => {
  const s = parsujSesje({ session_id: 'S1', aspsp: { name: 'Bank Millennium', country: 'PL' }, access: { valid_until: '2027-05-01T00:00:00Z' },
    accounts: [{ uid: 'u1', account_id: { iban: 'PL00000000000000000000009999' }, name: 'ROR', currency: 'PLN' }, 'u2', { nic: 1 }] });
  assert.equal(s?.id, 'S1');
  assert.deepEqual(s?.konta.map((k) => [k.uid, k.ibanKoniec]), [['u1', '9999'], ['u2', null]]);
  assert.equal(parsujSesje({ session_id: 'S1' }), null);
});

test('saldo: wybiera CLBD przed pozostałymi, ignoruje wpisy bez kwoty', () => {
  const s = parsujSaldo({ balances: [
    { balance_type: 'ITAV', balance_amount: { amount: '5', currency: 'PLN' } },
    { balance_type: 'CLBD', balance_amount: { amount: '123.45', currency: 'PLN' }, reference_date: '2026-11-15' },
    { balance_type: 'XPCD', balance_amount: { currency: 'PLN' } }] });
  assert.deepEqual(s, { kwota: 123.45, waluta: 'PLN', typ: 'CLBD', data: '2026-11-15' });
  assert.equal(parsujSaldo({ balances: [] }), null);
});

test('transakcje: znak wg DBIT/CRDT, kontrahent po właściwej stronie, continuation_key', () => {
  const p = parsujStroneTransakcji({ continuation_key: 'k2', transactions: [
    { entry_reference: 'R1', transaction_amount: { amount: '10.50', currency: 'PLN' }, credit_debit_indicator: 'DBIT', booking_date: '2026-11-10', creditor: { name: 'Sklep' }, debtor: { name: 'Ja' }, remittance_information: ['Zakupy', 'nr 5'] },
    { transaction_amount: { amount: '100', currency: 'PLN' }, credit_debit_indicator: 'CRDT', value_date: '2026-11-11T00:00:00', debtor: { name: 'Firma' } },
    { transaction_amount: { currency: 'PLN' }, booking_date: '2026-11-12' }] });
  assert.equal(p.dalej, 'k2');
  assert.equal(p.transakcje.length, 2);
  assert.deepEqual(p.transakcje.map((t) => [t.kwota, t.kontrahent, t.data, t.opis]), [[-10.5, 'Sklep', '2026-11-10', 'Zakupy nr 5'], [100, 'Firma', '2026-11-11', null]]);
});

test('klucze: referencja zachowana, identyczne bez referencji dostają kolejne numery, różne mają różny skrót', async () => {
  const baza = { data: '2026-11-10', kwota: -5, waluta: 'PLN', kontrahent: 'Kawiarnia', opis: null, status: 'BOOK' };
  const k = await nadajKlucze([{ ...baza, klucz: 'R1' }, { ...baza, klucz: null }, { ...baza, klucz: null }, { ...baza, kwota: -6, klucz: null }]);
  assert.equal(k[0]?.klucz, 'ref:R1');
  assert.match(k[1]?.klucz ?? '', /^h:[0-9a-f]{32}:0$/);
  assert.match(k[2]?.klucz ?? '', /:1$/);
  assert.notEqual(k[1]?.klucz.split(':')[1], k[3]?.klucz.split(':')[1]);
  assert.equal(new Set(k.map((x) => x.klucz)).size, 4);
});

test('znak kwoty: bez wskaźnika kwota zostaje jak jest, CRDT zawsze dodatnia, DBIT zawsze ujemna', () => {
  const t = (ind: string | undefined, amount: string): number | undefined =>
    parsujStroneTransakcji({ transactions: [{ transaction_amount: { amount, currency: 'PLN' }, booking_date: '2026-11-10', ...(ind === undefined ? {} : { credit_debit_indicator: ind }) }] }).transakcje[0]?.kwota;
  assert.equal(t(undefined, '-12.30'), -12.3);
  assert.equal(t(undefined, '12.30'), 12.3);
  assert.equal(t('DBIT', '12.30'), -12.3);
  assert.equal(t('DBIT', '-12.30'), -12.3);
  assert.equal(t('CRDT', '12.30'), 12.3);
});
