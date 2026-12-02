/** Max length of mailbox local-part (matches DB column). */
export const MAILBOX_LOCAL_PART_MAX_LENGTH = 64 as const;

/** Fallback slug when owner hint strips to empty. */
export const MAILBOX_DEFAULT_LOCAL_PART_SLUG = 'mailbox' as const;

/**
 * Allowed local-part characters after normalize (DEC-ADDRESS / plan §5).
 * Alphanumeric plus `.` `_` `-`.
 */
export const MAILBOX_LOCAL_PART_PATTERN = /^[a-z0-9]+(?:[._-][a-z0-9]+)*$/;

/**
 * Pure hex-looking local-parts of length ≥16 (tempmail smell).
 * Rejected when caller supplies `localPart` or as a generated default.
 */
export const MAILBOX_HEX_ONLY_LOCAL_PART_PATTERN = /^[0-9a-f]{16,}$/;

/** Postgres unique_violation — address conflict → 409. */
export const POSTGRES_UNIQUE_VIOLATION = '23505' as const;
