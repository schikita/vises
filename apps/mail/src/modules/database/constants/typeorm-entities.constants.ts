import { Mailbox } from '../entities/mailbox.entity';
import { MailMessage } from '../entities/mail-message.entity';
import { MailAttachment } from '../entities/mail-attachment.entity';

/**
 * Single source of truth for Nest DatabaseModule and TypeORM CLI DataSource.
 * Keep Nest and CLI entity lists in sync by editing only this file.
 */
export const TYPEORM_ENTITIES = [
  Mailbox,
  MailMessage,
  MailAttachment,
] as const;
