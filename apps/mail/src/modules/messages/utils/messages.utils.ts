import { HttpException, HttpStatus } from '@nestjs/common';
import { createReadStream } from 'node:fs';
import { access } from 'node:fs/promises';
import path from 'node:path';
import type {
  MailAttachmentMetadataDto,
  MailMessageDetailDto,
  MailMessageSummaryDto,
} from '@vises/contracts';
import type { MailAttachment } from '../../database/entities/mail-attachment.entity';
import type { MailMessage } from '../../database/entities/mail-message.entity';

/** Relative storage key: `<mailboxId>/<messageId>/<filename>`. */
export const buildAttachmentStoragePath = (
  mailboxId: string,
  messageId: string,
  filename: string,
): string => path.posix.join(mailboxId, messageId, filename);

/**
 * Resolve absolute path under `MAIL_ATTACHMENTS_DIR`.
 * Rejects path traversal outside the attachments root.
 */
export const resolveAttachmentAbsolutePath = (
  attachmentsRoot: string,
  storagePath: string,
): string => {
  const root = path.resolve(attachmentsRoot);
  const absolute = path.resolve(root, storagePath);
  const relative = path.relative(root, absolute);
  if (
    relative.startsWith('..') ||
    path.isAbsolute(relative) ||
    relative === ''
  ) {
    return throwAttachmentNotFound();
  }
  return absolute;
};

export const mapAttachmentToMetadata = (
  attachment: MailAttachment,
): MailAttachmentMetadataDto => ({
  id: attachment.id,
  filename: attachment.filename,
  contentType: attachment.contentType,
  size: attachment.sizeBytes,
});

/** Prefer Date header; fall back to receivedAt so wire `date` is always set. */
export const resolveMessageDateIso = (message: MailMessage): string =>
  message.date
    ? message.date.toISOString()
    : message.receivedAt.toISOString();

export const mapMessageToSummary = (
  message: MailMessage,
  hasAttachments: boolean,
): MailMessageSummaryDto => ({
  id: message.id,
  from: message.fromAddress,
  to: message.toAddress,
  subject: message.subject,
  date: resolveMessageDateIso(message),
  readAt: message.readAt ? message.readAt.toISOString() : null,
  archivedAt: message.archivedAt ? message.archivedAt.toISOString() : null,
  hasAttachments,
});

export const mapMessageToDetail = (
  message: MailMessage,
  attachments: MailAttachment[],
): MailMessageDetailDto => ({
  id: message.id,
  mailboxId: message.mailboxId,
  from: message.fromAddress,
  to: message.toAddress,
  subject: message.subject,
  messageId: message.messageId,
  date: resolveMessageDateIso(message),
  textBody: message.textBody,
  htmlBody: message.htmlBody,
  readAt: message.readAt ? message.readAt.toISOString() : null,
  archivedAt: message.archivedAt ? message.archivedAt.toISOString() : null,
  receivedAt: message.receivedAt.toISOString(),
  attachments: attachments.map(mapAttachmentToMetadata),
});

export const openAttachmentReadStream = (
  absolutePath: string,
): NodeJS.ReadableStream => createReadStream(absolutePath);

export const assertAttachmentFileExists = async (
  absolutePath: string,
): Promise<void> => {
  try {
    await access(absolutePath);
  } catch {
    return throwAttachmentNotFound();
  }
};

export const throwMailboxNotFound = (): never => {
  throw new HttpException({ detail: 'Mailbox not found' }, HttpStatus.NOT_FOUND);
};

export const throwMessageNotFound = (): never => {
  throw new HttpException({ detail: 'Message not found' }, HttpStatus.NOT_FOUND);
};

export const throwAttachmentNotFound = (): never => {
  throw new HttpException(
    { detail: 'Attachment not found' },
    HttpStatus.NOT_FOUND,
  );
};

/** Safe Content-Disposition filename token (strip quotes/control chars). */
export const sanitizeContentDispositionFilename = (filename: string): string =>
  filename.replace(/["\r\n]/g, '_');

/**
 * Safe relative filename for attachment storage (basename only, no path traversal).
 */
export const sanitizeAttachmentStorageFilename = (
  filename: string | undefined,
  fallbackIndex: number,
): string => {
  const fallback = `attachment-${fallbackIndex + 1}`;
  const raw = (filename ?? fallback).trim() || fallback;
  const base = path.basename(raw).replace(/[^\w.\-()+ ]+/g, '_');
  const trimmed = base.slice(0, 200).trim();
  return trimmed || fallback;
};

/** Deduplicate filenames within one message's attachment set. */
export const ensureUniqueAttachmentFilename = (
  filename: string,
  used: Set<string>,
): string => {
  if (!used.has(filename)) {
    used.add(filename);
    return filename;
  }

  let suffix = 2;
  let candidate = `${suffix}-${filename}`;
  while (used.has(candidate)) {
    suffix += 1;
    candidate = `${suffix}-${filename}`;
  }
  used.add(candidate);
  return candidate;
};
