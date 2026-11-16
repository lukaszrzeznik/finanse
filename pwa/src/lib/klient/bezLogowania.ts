/** Wdrożenie bez logowania (VITE_BEZ_LOGOWANIA=1): od razu tryb demo na danych testowych, bez kontaktu z bazą. */
export const bezLogowania = (): boolean => import.meta.env.VITE_BEZ_LOGOWANIA === '1';
