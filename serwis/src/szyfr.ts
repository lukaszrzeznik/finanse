import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';

const NAGLOWEK = Buffer.from('FWK1');
const DLUGOSC_KLUCZA = 32;

/** AES-256-GCM: nagłówek "FWK1" + iv (12) + tag (16) + szyfrogram. Uszkodzenie jednego bajtu wykrywa odszyfrowanie. */
export function zaszyfruj(dane: Buffer, klucz: Buffer): Buffer {
  if (klucz.length !== DLUGOSC_KLUCZA) throw new Error('Klucz kopii musi mieć 32 bajty');
  const iv = randomBytes(12);
  const szyfr = createCipheriv('aes-256-gcm', klucz, iv);
  const tresc = Buffer.concat([szyfr.update(dane), szyfr.final()]);
  return Buffer.concat([NAGLOWEK, iv, szyfr.getAuthTag(), tresc]);
}

export function odszyfruj(plik: Buffer, klucz: Buffer): Buffer {
  if (klucz.length !== DLUGOSC_KLUCZA) throw new Error('Klucz kopii musi mieć 32 bajty');
  if (plik.length < 32 || !plik.subarray(0, 4).equals(NAGLOWEK)) throw new Error('To nie jest kopia zapasowa tego serwisu');
  const rozszyfrator = createDecipheriv('aes-256-gcm', klucz, plik.subarray(4, 16));
  rozszyfrator.setAuthTag(plik.subarray(16, 32));
  return Buffer.concat([rozszyfrator.update(plik.subarray(32)), rozszyfrator.final()]);
}
