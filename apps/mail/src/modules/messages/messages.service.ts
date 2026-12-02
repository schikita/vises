import { Injectable, StreamableFile } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import type {
  MailMessageDetailDto,
  MailMessageListDto,
} from '@vises/contracts';
import {
  In,
  IsNull,
  type FindOptionsWhere,
  type Repository,
} from 'typeorm';
import type { AppEnv } from '../config';
import { MailAttachment } from '../database/entities/mail-attachment.entity';
import { MailMessage } from '../database/entities/mail-message.entity';
import { Mailbox } from '../database/entities/mailbox.entity';
import {
  LOCAL_DEMO_ATTACHMENT_BODY,
  LOCAL_DEMO_ATTACHMENT_CONTENT_TYPE,
  LOCAL_DEMO_ATTACHMENT_FILENAME,
} from './constants';
import type { GetMessageQueryDto } from './dto/get-message-query.dto';
import type { ListMessagesQueryDto } from './dto/list-messages-query.dto';
import type {
  SeedLocalDemoResult,
  StoreInboundMessageInput,
  StoreInboundMessageResult,
} from './messages.types';
import {
  assertAttachmentFileExists,
  buildAttachmentStoragePath,
  ensureUniqueAttachmentFilename,
  mapMessageToDetail,
  mapMessageToSummary,
  openAttachmentReadStream,
  resolveAttachmentAbsolutePath,
  sanitizeAttachmentStorageFilename,
  sanitizeContentDispositionFilename,
  throwAttachmentNotFound,
  throwMailboxNotFound,
  throwMessageNotFound,
} from './utils';

@Injectable()
export class MessagesService {
  constructor(
    @InjectRepository(Mailbox)
    private readonly mailboxes: Repository<Mailbox>,
    @InjectRepository(MailMessage)
    private readonly messages: Repository<MailMessage>,
    @InjectRepository(MailAttachment)
    private readonly attachments: Repository<MailAttachment>,
    private readonly config: ConfigService<AppEnv, true>,
  ) {}

  async list(
    mailboxId: string,
    query: ListMessagesQueryDto,
  ): Promise<MailMessageListDto> {
    await this.requireMailbox(mailboxId);

    const unreadOnly = query.unreadOnly === true;
    const includeArchived = query.includeArchived === true;

    const where: FindOptionsWhere<MailMessage> = { mailboxId };

    if (unreadOnly) {
      where.readAt = IsNull();
    }
    if (!includeArchived) {
      where.archivedAt = IsNull();
    }

    const rows = await this.messages.find({
      where,
      order: { receivedAt: 'DESC' },
    });

    const hasAttachmentsByMessageId =
      await this.loadHasAttachmentsByMessageId(rows.map((row) => row.id));

    return {
      items: rows.map((row) =>
        mapMessageToSummary(
          row,
          hasAttachmentsByMessageId.has(row.id),
        ),
      ),
    };
  }

  async getById(
    mailboxId: string,
    messageId: string,
    query: GetMessageQueryDto,
  ): Promise<MailMessageDetailDto> {
    await this.requireMailbox(mailboxId);
    const message = await this.requireMessage(mailboxId, messageId);

    if (query.markRead === true && !message.readAt) {
      message.readAt = new Date();
      await this.messages.save(message);
    }

    const attachments = await this.attachments.find({
      where: { messageId: message.id },
      order: { filename: 'ASC' },
    });

    return mapMessageToDetail(message, attachments);
  }

  async markRead(
    mailboxId: string,
    messageId: string,
  ): Promise<MailMessageDetailDto> {
    await this.requireMailbox(mailboxId);
    const message = await this.requireMessage(mailboxId, messageId);

    if (!message.readAt) {
      message.readAt = new Date();
      await this.messages.save(message);
    }

    const attachments = await this.attachments.find({
      where: { messageId: message.id },
      order: { filename: 'ASC' },
    });

    return mapMessageToDetail(message, attachments);
  }

  async archive(
    mailboxId: string,
    messageId: string,
  ): Promise<MailMessageDetailDto> {
    await this.requireMailbox(mailboxId);
    const message = await this.requireMessage(mailboxId, messageId);

    if (!message.archivedAt) {
      message.archivedAt = new Date();
      await this.messages.save(message);
    }

    const attachments = await this.attachments.find({
      where: { messageId: message.id },
      order: { filename: 'ASC' },
    });

    return mapMessageToDetail(message, attachments);
  }

  async downloadAttachment(
    mailboxId: string,
    messageId: string,
    attachmentId: string,
  ): Promise<StreamableFile> {
    await this.requireMailbox(mailboxId);
    await this.requireMessage(mailboxId, messageId);

    const attachment = await this.attachments.findOneBy({
      id: attachmentId,
      messageId,
    });
    if (!attachment) {
      return throwAttachmentNotFound();
    }

    const attachmentsRoot = this.config.get('MAIL_ATTACHMENTS_DIR', {
      infer: true,
    });
    const absolutePath = resolveAttachmentAbsolutePath(
      attachmentsRoot,
      attachment.storagePath,
    );
    await assertAttachmentFileExists(absolutePath);

    const stream = openAttachmentReadStream(absolutePath);
    const safeName = sanitizeContentDispositionFilename(attachment.filename);

    return new StreamableFile(stream as import('stream').Readable, {
      type: attachment.contentType,
      disposition: `attachment; filename="${safeName}"`,
      length: attachment.sizeBytes,
    });
  }

  /**
   * Persist one inbound message for a known mailbox (SMTP / future adapters).
   * Writes attachment bytes under `MAIL_ATTACHMENTS_DIR/<mailboxId>/<messageId>/`.
   */
  async storeInboundMessage(
    input: StoreInboundMessageInput,
  ): Promise<StoreInboundMessageResult> {
    await this.requireMailbox(input.mailboxId);

    const messageId = randomUUID();
    const now = new Date();

    const message = this.messages.create({
      id: messageId,
      mailboxId: input.mailboxId,
      fromAddress: input.fromAddress,
      toAddress: input.toAddress,
      subject: input.subject,
      messageId: input.rfcMessageId,
      date: input.date,
      textBody: input.textBody,
      htmlBody: input.htmlBody,
      readAt: null,
      archivedAt: null,
      createdAt: now,
      receivedAt: now,
    });
    await this.messages.save(message);

    const attachmentsRoot = this.config.get('MAIL_ATTACHMENTS_DIR', {
      infer: true,
    });
    const usedFilenames = new Set<string>();

    for (let index = 0; index < input.attachments.length; index += 1) {
      const item = input.attachments[index];
      if (!item) {
        continue;
      }
      const safeName = ensureUniqueAttachmentFilename(
        sanitizeAttachmentStorageFilename(item.filename, index),
        usedFilenames,
      );
      const storagePath = buildAttachmentStoragePath(
        input.mailboxId,
        messageId,
        safeName,
      );
      const absolutePath = resolveAttachmentAbsolutePath(
        attachmentsRoot,
        storagePath,
      );
      await mkdir(path.dirname(absolutePath), { recursive: true });
      await writeFile(absolutePath, item.content);

      const attachment = this.attachments.create({
        id: randomUUID(),
        messageId,
        filename: safeName,
        contentType: item.contentType || 'application/octet-stream',
        sizeBytes: item.content.byteLength,
        storagePath,
      });
      await this.attachments.save(attachment);
    }

    return {
      mailboxId: input.mailboxId,
      messageId,
      attachmentCount: input.attachments.length,
    };
  }

  /**
   * Local verification helper (MAIL-TASK-005). Inserts one unread message and
   * one attachment file under `MAIL_ATTACHMENTS_DIR/<mailboxId>/<messageId>/`.
   * Invoked only via `pnpm --filter @vises/mail run seed:local-demo` — not an HTTP route.
   */
  async seedLocalDemo(mailboxId: string): Promise<SeedLocalDemoResult> {
    const mailbox = await this.requireMailbox(mailboxId);

    const messageId = randomUUID();
    const attachmentId = randomUUID();
    const now = new Date();
    const storagePath = buildAttachmentStoragePath(
      mailboxId,
      messageId,
      LOCAL_DEMO_ATTACHMENT_FILENAME,
    );

    const message = this.messages.create({
      id: messageId,
      mailboxId,
      fromAddress: 'sender@example.com',
      toAddress: mailbox.address,
      subject: 'Local demo message',
      messageId: `<${messageId}@mail.localhost>`,
      date: now,
      textBody: 'Hello from vises-mail local demo seed.',
      htmlBody: '<p>Hello from vises-mail local demo seed.</p>',
      readAt: null,
      archivedAt: null,
      createdAt: now,
      receivedAt: now,
    });
    await this.messages.save(message);

    const attachmentsRoot = this.config.get('MAIL_ATTACHMENTS_DIR', {
      infer: true,
    });
    const absolutePath = resolveAttachmentAbsolutePath(
      attachmentsRoot,
      storagePath,
    );
    await mkdir(path.dirname(absolutePath), { recursive: true });
    await writeFile(absolutePath, LOCAL_DEMO_ATTACHMENT_BODY, 'utf8');

    const attachment = this.attachments.create({
      id: attachmentId,
      messageId,
      filename: LOCAL_DEMO_ATTACHMENT_FILENAME,
      contentType: LOCAL_DEMO_ATTACHMENT_CONTENT_TYPE,
      sizeBytes: Buffer.byteLength(LOCAL_DEMO_ATTACHMENT_BODY, 'utf8'),
      storagePath,
    });
    await this.attachments.save(attachment);

    return {
      mailboxId,
      messageId,
      attachmentId,
      storagePath,
    };
  }

  private async requireMailbox(mailboxId: string): Promise<Mailbox> {
    const mailbox = await this.mailboxes.findOneBy({ id: mailboxId });
    if (!mailbox) {
      return throwMailboxNotFound();
    }
    return mailbox;
  }

  private async requireMessage(
    mailboxId: string,
    messageId: string,
  ): Promise<MailMessage> {
    const message = await this.messages.findOneBy({ id: messageId, mailboxId });
    if (!message) {
      return throwMessageNotFound();
    }
    return message;
  }

  private async loadHasAttachmentsByMessageId(
    messageIds: string[],
  ): Promise<Set<string>> {
    if (messageIds.length === 0) {
      return new Set();
    }

    const rows = await this.attachments.find({
      where: { messageId: In(messageIds) },
      select: { messageId: true },
    });

    return new Set(rows.map((row) => row.messageId));
  }
}
