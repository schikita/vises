/** HTTP header name (canonical casing for docs / examples). */
export const MAIL_SERVICE_API_KEY_HEADER = 'X-Mail-Service-Key' as const;

/** Express/Node lower-cases incoming header names. */
export const MAIL_SERVICE_API_KEY_HEADER_LOWER =
  'x-mail-service-key' as const;

/** Env key for the static mail-service credential (empty ⇒ fail-closed 401). */
export const MAIL_SERVICE_API_KEY_ENV = 'VISES_MAIL_SERVICE_API_KEY' as const;
