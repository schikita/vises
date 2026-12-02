/**
 * Attachment metadata on message detail (mail-service §4.7 / §5.3).
 * Bytes are not included; download uses the authenticated attachment route.
 */
export type MailAttachmentMetadataDto = {
  id: string;
  filename: string;
  contentType: string;
  /** Size in bytes */
  size: number;
};

/**
 * Inbox list row (`GET .../messages`, mail-service §4.6).
 * Headers only — no body fields.
 */
export type MailMessageSummaryDto = {
  id: string;
  from: string;
  to: string;
  subject: string;
  /** Message Date header as ISO-8601 when parseable */
  date: string;
  /** ISO-8601 timestamp when marked read; null when unread */
  readAt: string | null;
  /** ISO-8601 timestamp when soft-archived; null otherwise */
  archivedAt: string | null;
  hasAttachments: boolean;
};

/**
 * Message list response (`GET .../messages`, mail-service §4.6).
 * Prefer `{ items }` for pagination-ready consistency with mailbox lists.
 */
export type MailMessageListDto = {
  items: MailMessageSummaryDto[];
};

/**
 * Full message resource (`GET .../messages/:messageId`, mail-service §4.7 / §5.2).
 * `attachments` carries metadata only (DEC-MESSAGES).
 */
export type MailMessageDetailDto = {
  id: string;
  mailboxId: string;
  from: string;
  to: string;
  subject: string;
  /** SMTP Message-ID header when present */
  messageId: string | null;
  /** Message Date header as ISO-8601 when parseable */
  date: string;
  textBody: string | null;
  htmlBody: string | null;
  /** ISO-8601 timestamp when marked read; null when unread */
  readAt: string | null;
  /** ISO-8601 timestamp when soft-archived; null otherwise */
  archivedAt: string | null;
  /** ISO-8601 timestamp when the message was received/stored */
  receivedAt: string;
  attachments: MailAttachmentMetadataDto[];
};
