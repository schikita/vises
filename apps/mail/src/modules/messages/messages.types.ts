/** Result of `MessagesService.seedLocalDemo` (local verification only). */
export type SeedLocalDemoResult = {
  mailboxId: string;
  messageId: string;
  attachmentId: string;
  storagePath: string;
};

/** One attachment payload ready for disk + DB persistence. */
export type StoreInboundAttachmentInput = {
  filename: string;
  contentType: string;
  content: Buffer;
};

/**
 * Parsed inbound mail for one mailbox recipient.
 * Shared persistence path for SMTP (and future adapters).
 */
export type StoreInboundMessageInput = {
  mailboxId: string;
  fromAddress: string;
  toAddress: string;
  subject: string;
  rfcMessageId: string | null;
  date: Date | null;
  textBody: string | null;
  htmlBody: string | null;
  attachments: StoreInboundAttachmentInput[];
};

/** Result of `MessagesService.storeInboundMessage`. */
export type StoreInboundMessageResult = {
  mailboxId: string;
  messageId: string;
  attachmentCount: number;
};
