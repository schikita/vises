/** Outbound auth header for apps/mail (must match mail guard). */
export const MAIL_CLIENT_SERVICE_KEY_HEADER = 'X-Mail-Service-Key';

/** Mail HTTP paths under MAIL_SERVICE_URL. */
export const MAIL_CLIENT_MAILBOXES_PATH = '/api/mailboxes';

/** Inbox poll budget (~90s) for OTP / first-password waits. */
export const MAIL_CLIENT_INBOX_TIMEOUT_MS = 90_000;

/** Steady poll interval while waiting for a message. */
export const MAIL_CLIENT_POLL_INTERVAL_MS = 250;

/** Italy VMS verification code cue (capture group 1 = NNN-NNN). */
export const MAIL_CLIENT_OTP_PATTERN = /Код подтверждения:\s*(\d{3}-\d{3})/;

/**
 * First-password cue: after пароль / password / Password / временный пароль,
 * capture the next letters/digits token (length ≥ 4). Tunable for OQ-2.
 */
export const MAIL_CLIENT_FIRST_PASSWORD_CUE_PATTERN =
  /(?:временный\s+пароль|пароль|Password|password)[^\wА-Яа-яЁё]{0,80}([A-Za-z0-9]{4,})/i;

/** Non-PII messages for HTTP / browser failure mapping. */
export const MAIL_CLIENT_UPSTREAM_ERROR_MESSAGE = 'Mail service request failed';

export const MAIL_CLIENT_UNAUTHORIZED_MESSAGE = 'Mail service unauthorized';

export const MAIL_CLIENT_OTP_TIMEOUT_MESSAGE =
  'Verification code was not found in time';

export const MAIL_CLIENT_PASSWORD_TIMEOUT_MESSAGE =
  'First password was not found in time';

/** Outbound HTTP timeout for a single mail API call. */
export const MAIL_CLIENT_HTTP_TIMEOUT_MS = 30_000;
