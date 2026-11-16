/** Czytelny komunikat po polsku zamiast surowego błędu Supabase Auth. */
export function komunikatBledu(kod: string | undefined): string {
  if (kod === 'invalid_credentials') return 'Nieprawidłowy e-mail lub hasło.';
  if (kod === 'email_not_confirmed') return 'Adres e-mail nie jest jeszcze potwierdzony.';
  if (kod === 'over_request_rate_limit' || kod === 'over_email_send_rate_limit') return 'Za dużo prób. Spróbuj za chwilę.';
  return 'Nie udało się zalogować. Spróbuj ponownie.';
}
