/**
 * Create-mailbox request body (`POST /api/mailboxes`, mail-service §4.3).
 * `ownerExternalId` is opaque (DEC-OWNER); optional fields follow DEC-ADDRESS.
 */
export type MailboxCreateDto = {
  ownerExternalId: string;
  ownerLabel?: string;
  localPart?: string;
  domain?: string;
};

/**
 * Mailbox resource on the wire (create/detail/archive responses, mail-service §4.3–§4.5 / §5.1).
 * Timestamps are ISO-8601; `archivedAt` is null when not soft-archived (DEC-SOFTDELETE).
 */
export type MailboxDto = {
  id: string;
  address: string;
  localPart: string;
  domain: string;
  ownerExternalId: string;
  ownerLabel: string | null;
  /** ISO-8601 timestamp */
  createdAt: string;
  /** ISO-8601 timestamp when soft-archived; null otherwise */
  archivedAt: string | null;
};

/**
 * Mailbox list response (`GET /api/mailboxes`, mail-service §4.4).
 * Prefer `{ items }` for pagination-ready consistency.
 */
export type MailboxListDto = {
  items: MailboxDto[];
};
