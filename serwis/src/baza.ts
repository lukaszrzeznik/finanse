import { readFileSync } from 'node:fs';
import pg from 'pg';
import type { Konfiguracja } from './typy.ts';

/** Pula połączeń z bazą; TLS zawsze weryfikowany (opcjonalnie z własnym certyfikatem CA). */
export function otworzBaze(konf: Konfiguracja): pg.Pool {
  const ca = konf.plikCa ? readFileSync(konf.plikCa, 'utf8') : undefined;
  return new pg.Pool({ connectionString: konf.adresBazy, max: 2, ssl: { rejectUnauthorized: true, ...(ca ? { ca } : {}) } });
}
