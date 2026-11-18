/** Godziny (UTC) automatycznego zgrywania z banku: zgodne z harmonogramem `pg_cron` (migracja cron_bank_sync). */
export const GODZINY_CRONA_UTC = [6, 13, 20];
/** Po tylu godzinach bez udanego odczytu dane uznajemy za potencjalnie nieaktualne (najdłuższa przerwa crona to 11 h). */
export const PROG_NIEAKTUALNE_GODZIN = 14;
/** Tyle dni przed końcem zgody bankowej pokazujemy ostrzeżenie. */
export const PROG_ZGODY_DNI = 14;
export const STREFA = 'Europe/Warsaw';
