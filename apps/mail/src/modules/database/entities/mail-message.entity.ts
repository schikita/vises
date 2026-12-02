import { Column, Entity, Index, PrimaryColumn } from 'typeorm';

/**
 * Inbound mail stored against a mailbox (spec §5.2).
 * Soft-archive via `archivedAt`; `readAt` null means unread (DEC-SOFTDELETE).
 */
@Entity({ name: 'mail_messages' })
@Index(['mailboxId', 'receivedAt'])
export class MailMessage {
  @PrimaryColumn({ type: 'varchar', length: 40 })
  id!: string;

  @Column({ name: 'mailbox_id', type: 'varchar', length: 40 })
  mailboxId!: string;

  @Column({ name: 'from_address', type: 'varchar', length: 320 })
  fromAddress!: string;

  @Column({ name: 'to_address', type: 'varchar', length: 320 })
  toAddress!: string;

  @Column({ type: 'varchar', length: 998, default: '' })
  subject!: string;

  /** SMTP Message-ID header when present. */
  @Column({
    name: 'message_id',
    type: 'varchar',
    length: 998,
    nullable: true,
  })
  messageId!: string | null;

  /** Message Date header when parseable. */
  @Column({ type: 'timestamptz', nullable: true })
  date!: Date | null;

  @Column({ name: 'text_body', type: 'text', nullable: true })
  textBody!: string | null;

  @Column({ name: 'html_body', type: 'text', nullable: true })
  htmlBody!: string | null;

  @Column({
    name: 'read_at',
    type: 'timestamptz',
    nullable: true,
  })
  readAt!: Date | null;

  @Column({
    name: 'archived_at',
    type: 'timestamptz',
    nullable: true,
  })
  archivedAt!: Date | null;

  @Column({
    name: 'created_at',
    type: 'timestamptz',
    default: () => 'NOW()',
  })
  createdAt!: Date;

  @Column({
    name: 'received_at',
    type: 'timestamptz',
    default: () => 'NOW()',
  })
  receivedAt!: Date;
}
