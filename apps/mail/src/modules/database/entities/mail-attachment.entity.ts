import { Column, Entity, Index, PrimaryColumn } from 'typeorm';

/**
 * Attachment metadata for a stored message (spec §5.3).
 * Bytes live on disk under `MAIL_ATTACHMENTS_DIR`; `storagePath` is relative.
 */
@Entity({ name: 'mail_attachments' })
@Index(['messageId'])
export class MailAttachment {
  @PrimaryColumn({ type: 'varchar', length: 40 })
  id!: string;

  @Column({ name: 'message_id', type: 'varchar', length: 40 })
  messageId!: string;

  @Column({ type: 'varchar', length: 255 })
  filename!: string;

  @Column({ name: 'content_type', type: 'varchar', length: 200 })
  contentType!: string;

  @Column({ name: 'size_bytes', type: 'int' })
  sizeBytes!: number;

  @Column({ name: 'storage_path', type: 'varchar', length: 1000 })
  storagePath!: string;
}
