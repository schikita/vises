import type { AddressObject, Attachment, ParsedMail } from 'mailparser';
import {
  SMTP_MESSAGE_TOO_LARGE_RESPONSE_CODE,
  SMTP_TEMPORARY_FAILURE_RESPONSE_CODE,
  SMTP_USER_UNKNOWN_MESSAGE,
  SMTP_USER_UNKNOWN_RESPONSE_CODE,
} from '../constants';
import type {
  ParsedInboundAttachment,
  SmtpResponseError,
} from '../inbound-smtp.types';

/**
 * Normalize an SMTP RCPT/MAIL address: strip angle brackets, lowercase.
 */
export const normalizeSmtpAddress = (raw: string): string => {
  const trimmed = raw.trim();
  const unwrapped =
    trimmed.startsWith('<') && trimmed.endsWith('>')
      ? trimmed.slice(1, -1).trim()
      : trimmed;
  return unwrapped.toLowerCase();
};

export const createSmtpUserUnknownError = (): SmtpResponseError => {
  const error = new Error(SMTP_USER_UNKNOWN_MESSAGE) as SmtpResponseError;
  error.responseCode = SMTP_USER_UNKNOWN_RESPONSE_CODE;
  return error;
};

export const createSmtpMessageTooLargeError = (): SmtpResponseError => {
  const error = new Error('Message size exceeds limit') as SmtpResponseError;
  error.responseCode = SMTP_MESSAGE_TOO_LARGE_RESPONSE_CODE;
  return error;
};

export const createSmtpTemporaryFailureError = (
  detail: string,
): SmtpResponseError => {
  const error = new Error(detail) as SmtpResponseError;
  error.responseCode = SMTP_TEMPORARY_FAILURE_RESPONSE_CODE;
  return error;
};

/** First email address from a mailparser address object, or empty string. */
export const extractFirstAddress = (
  value: AddressObject | AddressObject[] | undefined,
): string => {
  if (!value) {
    return '';
  }
  const firstObject = Array.isArray(value) ? value[0] : value;
  if (!firstObject) {
    return '';
  }
  const first = firstObject.value[0];
  if (!first || !first.address) {
    return '';
  }
  return first.address;
};

export const mapParsedAttachments = (
  attachments: Attachment[],
): ParsedInboundAttachment[] =>
  attachments.map((attachment) => ({
    filename: attachment.filename ?? 'attachment',
    contentType: attachment.contentType || 'application/octet-stream',
    content: Buffer.isBuffer(attachment.content)
      ? attachment.content
      : Buffer.from(String(attachment.content)),
  }));

export const resolveParsedHtmlBody = (
  html: ParsedMail['html'],
): string | null => {
  if (html === false || html === undefined || html === '') {
    return null;
  }
  return html;
};

export const resolveParsedTextBody = (
  text: ParsedMail['text'],
): string | null => {
  if (text === undefined || text === '') {
    return null;
  }
  return text;
};

export const resolveParsedSubject = (
  subject: ParsedMail['subject'],
): string => (subject === undefined ? '' : subject);

export const resolveParsedRfcMessageId = (
  messageId: ParsedMail['messageId'],
): string | null => {
  if (messageId === undefined || messageId === '') {
    return null;
  }
  return messageId;
};

export const resolveParsedDate = (date: ParsedMail['date']): Date | null =>
  date instanceof Date && !Number.isNaN(date.getTime()) ? date : null;

/**
 * Buffer the SMTP DATA stream. Rejects when the client exceeded SIZE.
 */
export const collectSmtpDataStream = (
  stream: NodeJS.ReadableStream & {
    byteLength: number;
    sizeExceeded: boolean;
  },
): Promise<Buffer> =>
  new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];

    stream.on('data', (chunk: Buffer | string) => {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    });

    stream.on('error', (error: Error) => {
      reject(error);
    });

    stream.on('end', () => {
      if (stream.sizeExceeded) {
        reject(createSmtpMessageTooLargeError());
        return;
      }
      resolve(Buffer.concat(chunks));
    });
  });
