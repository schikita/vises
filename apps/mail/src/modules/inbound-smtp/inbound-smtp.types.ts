/** Error shape smtp-server reads for custom SMTP response codes. */
export type SmtpResponseError = Error & {
  responseCode: number;
};

/** One accepted RCPT that matched an active mailbox. */
export type AcceptedSmtpRecipient = {
  address: string;
  mailboxId: string;
};

/** Attachment bytes extracted from MIME before MessagesService persistence. */
export type ParsedInboundAttachment = {
  filename: string;
  contentType: string;
  content: Buffer;
};
