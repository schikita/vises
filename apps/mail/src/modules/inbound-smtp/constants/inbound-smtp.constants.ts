/** SMTP 550 — mailbox / user unknown (preferred reject for unmatched RCPT). */
export const SMTP_USER_UNKNOWN_RESPONSE_CODE = 550 as const;

/** SMTP 552 — message exceeds size limit (when SIZE exceeded). */
export const SMTP_MESSAGE_TOO_LARGE_RESPONSE_CODE = 552 as const;

/** SMTP 451 — temporary failure while processing DATA. */
export const SMTP_TEMPORARY_FAILURE_RESPONSE_CODE = 451 as const;

/** Default reject text for unmatched RCPT TO. */
export const SMTP_USER_UNKNOWN_MESSAGE = 'User unknown' as const;

/**
 * When set to `1`, skip binding the SMTP listener (seed / one-shot CLIs that
 * share AppModule with a already-running mail process).
 */
export const MAIL_SKIP_SMTP_LISTEN_ENV = 'MAIL_SKIP_SMTP_LISTEN' as const;
