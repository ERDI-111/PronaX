/**
 * Error codes the Google sign-in routes send back to /kycu as ?error=<code>,
 * with the message shown to the visitor. Plain data so both the server routes
 * and the login page can import it.
 */
export const GOOGLE_AUTH_ERRORS = {
  google_not_configured:
    'Kyçja me Google nuk është e disponueshme momentalisht. Ju lutem kyçuni me email dhe fjalëkalim.',
  google_config_invalid:
    'Kyçja me Google nuk është e disponueshme momentalisht për shkak të një problemi konfigurimi. Ju lutem kyçuni me email dhe fjalëkalim.',
  google_credentials_rejected:
    'Kyçja me Google nuk mund të kryhet momentalisht. Ju lutem provoni më vonë ose kyçuni me email dhe fjalëkalim.',
  google_cancelled: 'Kyçja me Google u anulua. Mund të provoni përsëri.',
  google_session_expired:
    'Seanca e kyçjes me Google skadoi ose nuk u njoh. Ju lutem klikoni përsëri "Vazhdo me Google".',
  google_email_unverified:
    'Adresa email e kësaj llogarie Google nuk është e verifikuar. Verifikojeni te Google dhe provoni përsëri.',
  google_failed: 'Kyçja me Google dështoi. Ju lutem provoni përsëri pas pak.',
} as const;

export type GoogleAuthErrorCode = keyof typeof GOOGLE_AUTH_ERRORS;

export function getGoogleAuthErrorMessage(code: string | null | undefined): string | null {
  if (!code) return null;
  return Object.prototype.hasOwnProperty.call(GOOGLE_AUTH_ERRORS, code)
    ? GOOGLE_AUTH_ERRORS[code as GoogleAuthErrorCode]
    : null;
}
